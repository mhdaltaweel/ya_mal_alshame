const axios = require('axios');

// API PayPal Orders v2 : appels directs avec axios (pas de SDK)
// doc : https://developer.paypal.com/docs/api/orders/v2/
class PaypalService {
    constructor(){
        this.apiUrl = process.env.PAYPAL_API_URL || 'https://api-m.sandbox.paypal.com';
        this.clientId = process.env.PAYPAL_CLIENT_ID;
        this.clientSecret = process.env.PAYPAL_CLIENT_SECRET;

        // jeton d'accès gardé en mémoire tant qu'il est valide
        this.jeton = null;
        this.jetonExpireA = 0;
    }

    // obtenir un jeton d'accès OAuth2 (client_credentials)
    async getAccessToken(){
        if (this.jeton && Date.now() < this.jetonExpireA) {
            return this.jeton;
        }

        try {
            const reponse = await axios.post(
                `${this.apiUrl}/v1/oauth2/token`,
                'grant_type=client_credentials',
                {
                    auth : { username : this.clientId, password : this.clientSecret },
                    headers : { 'Content-Type' : 'application/x-www-form-urlencoded' },
                    timeout : 15000
                }
            );

            this.jeton = reponse.data.access_token;
            // on le renouvelle une minute avant son expiration réelle
            this.jetonExpireA = Date.now() + (reponse.data.expires_in - 60) * 1000;
            return this.jeton;

        } catch (error) {
            console.error('Erreur PayPal token:', error.response?.data || error.message);
            throw new Error('Erreur d\'authentification PayPal');
        }
    }

    // en-têtes communs aux appels de l'API Orders
    async headers(requestId){
        const h = {
            'Authorization' : `Bearer ${await this.getAccessToken()}`,
            'Content-Type' : 'application/json',
            // réponse complète (montants, captures...) et pas seulement id + statut
            'Prefer' : 'return=representation'
        };
        // clé d'idempotence : la même requête rejouée ne s'exécute qu'une fois chez PayPal
        if (requestId) h['PayPal-Request-Id'] = requestId;
        return h;
    }

    // erreur PayPal -> Error avec le code HTTP et la raison PayPal (ex: INSTRUMENT_DECLINED)
    erreurPaypal(error, message){
        // jeton refusé : on l'oublie pour en redemander un au prochain appel
        if (error.response?.status === 401) this.jeton = null;

        const err = new Error(message);
        err.paypalStatus = error.response?.status;
        err.paypalIssue = error.response?.data?.details?.[0]?.issue;
        return err;
    }

    // créer un ordre : le client devra l'approuver sur PayPal
    // le montant vient TOUJOURS de la base (commande.total_prix), jamais du navigateur
    async creerOrdre({ commande_id, numero_commande, montant }){
        const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';

        const ordre = {
            intent : 'CAPTURE',
            purchase_units : [{
                custom_id : String(commande_id),
                description : `Commande ${numero_commande}`,
                amount : {
                    currency_code : 'EUR',
                    value : Number(montant).toFixed(2)
                }
            }],
            payment_source : {
                paypal : {
                    experience_context : {
                        brand_name : 'Ya Mal AlSham Restaurant',
                        locale : 'fr-FR',
                        shipping_preference : 'NO_SHIPPING',   // l'adresse est déjà gérée par notre site
                        user_action : 'PAY_NOW',               // bouton "Payer" chez PayPal
                        payment_method_preference : 'IMMEDIATE_PAYMENT_REQUIRED', // pas de paiement différé
                        return_url : `${clientUrl}/paiement/paypal/retour`,
                        cancel_url : `${clientUrl}/paiement/${commande_id}`
                    }
                }
            }
        };

        try {
            const reponse = await axios.post(
                `${this.apiUrl}/v2/checkout/orders`,
                ordre,
                { headers : await this.headers(), timeout : 15000 }
            );
            return reponse.data;

        } catch (error) {
            console.error('Erreur PayPal creerOrdre:', error.response?.data || error.message);
            throw this.erreurPaypal(error, 'Erreur lors de la création du paiement PayPal');
        }
    }

    // capturer un ordre approuvé : c'est ICI que l'argent est pris
    async capturerOrdre(orderId){
        try {
            const reponse = await axios.post(
                `${this.apiUrl}/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`,
                {},
                // même ordre -> même clé : un 2e appel renvoie la même capture, sans payer 2 fois
                { headers : await this.headers(`capture-${orderId}`), timeout : 15000 }
            );
            return reponse.data;

        } catch (error) {
            console.error('Erreur PayPal capturerOrdre:', error.response?.data || error.message);
            throw this.erreurPaypal(error, 'Erreur lors de la capture du paiement PayPal');
        }
    }

    // lire un ordre (utile s'il a déjà été capturé)
    async recupererOrdre(orderId){
        try {
            const reponse = await axios.get(
                `${this.apiUrl}/v2/checkout/orders/${encodeURIComponent(orderId)}`,
                { headers : await this.headers(), timeout : 15000 }
            );
            return reponse.data;

        } catch (error) {
            console.error('Erreur PayPal recupererOrdre:', error.response?.data || error.message);
            throw this.erreurPaypal(error, 'Erreur lors de la lecture du paiement PayPal');
        }
    }

    // le lien PayPal où envoyer le client pour approuver le paiement
    lienApprobation(ordre){
        return ordre.links?.find(l => l.rel === 'payer-action' || l.rel === 'approve')?.href;
    }
}

module.exports = new PaypalService();

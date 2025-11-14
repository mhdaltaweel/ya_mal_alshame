const axios = require('axios');

// gerer le doublant dans webHooks 
// CREATE TABLE webhooks_processed (
//   id INT AUTO_INCREMENT PRIMARY KEY,
//   webhook_id VARCHAR(255) NOT NULL UNIQUE,  -- ← ID du webhook (charge_id)
//   webhook_type VARCHAR(50),                  -- 'payment', 'refund', etc.
//   payload JSON,                              -- Corps complet du webhook
//   processed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//   INDEX idx_webhook_id (webhook_id)
// );
class TapService {
    constructor(){
        this.apiUrl = process.env.TAP_API_URL || 'https://api.tap.company/v2';
        this.secretKey = process.env.TAP_SECRET_KEY;
    }


    // creer une charge de paiment 
    async createCharge(chargeData){
        try {
            const reponse = await axios.post(`${this.apiUrl}/charges`, 
                chargeData,
            {
                headers:{
                    'Authorization' : `Bearer ${this.secretKey}`,
                    'Content-Type' : 'application/json'
                }
            }
        );
        return reponse.data;
        } catch (error) {
            console.error('Erreur Tap createCharge:', error.response?.data || error.message);
            throw new Error('Erreur lors de la création du paiement Tap');
        }
    }

    //chercher les detailles d'une charge
    async retrieveCharge(chargeId){
        try {
            const reponse = await axios.get(
                `${this.apiUrl}/charges/${chargeId}`,
                {
                    headers:{
                        'Authorization' : `Bearer ${this.secretKey}`
                    }
                }
            );
            return reponse.data;
        } catch (error) {
            console.error('Erreur Tap retrieve Charge:', error.response?.data || error.message);
            throw new Error('Erreur lors de la récupération du paiement ');
        }
    }


    // Créer un objet charge pour Tap
    buildChargeObject(commandeData) {
        const { commande_id, numero_commande, total_prix, user } = commandeData;

        return {
            amount: parseFloat(total_prix),
            currency: 'KWD',
            threeDSecure: true,
            save_card: false,
            description: `Commande ${numero_commande}`,
            statement_descriptor: 'Ya Mal AlSham Restaurant',
            metadata: {
                commande_id: commande_id.toString(),
                numero_commande: numero_commande,
                udf1: 'custom_field_1'
            },
            reference: {
                transaction: numero_commande,
                order: commande_id.toString()
            },
            receipt: {
                email: true,
                sms: true
            },
            customer: {
                first_name: user.prenom,
                last_name: user.nom,
                email: user.email,
                phone: {
                country_code: '965',
                number: user.telephone
                }
            },
            source: {
                id: 'src_all'
            },
            post: {
                url: `${process.env.CLIENT_URL}/payment/callback`
            },
            redirect: {
                url: `${process.env.CLIENT_URL}/payment/success`
            }
        };
    }

    // vérifier la signature du webHook
    verifyWebhookSignature(payload, signature){
        const crypto = require('crypto');
        const webhookSecret = process.env.TAP_WEBHOOK_SECRET;

        const computedSignature = crypto.createHmac('sha256' , webhookSecret).update(JSON.stringify(payload)).digest('hex');
        
        return computedSignature === signature;
    }

}

module.exports = new TapService();
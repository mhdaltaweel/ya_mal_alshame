const Commande = require('../models/Commande');
const Paiement = require('../models/Paiement');
const User = require('../models/User');
const tapService = require('../services/tapService');
const Panier = require('../models/Panier');
const { TAP_ACTIF } = require('../config/paiement');

// comparer des montants sans erreur d'arrondi (DECIMAL(10,2) en base)
const enCentimes = (montant) => Math.round(Number(montant) * 100);

// la charge Tap correspond-elle bien à CE paiement et à CETTE commande ?
const chargeCorrespond = (tapCharge, paiement, commande) =>
    tapCharge.id === paiement.transaction_id &&
    tapCharge.currency === 'KWD' &&
    String(tapCharge.metadata?.commande_id) === String(commande.id) &&
    enCentimes(tapCharge.amount) === enCentimes(paiement.montant) &&
    enCentimes(paiement.montant) === enCentimes(commande.total_prix);

const STATUTS_TAP_ECHEC = ['FAILED', 'DECLINED', 'CANCELLED', 'ABANDONED', 'RESTRICTED', 'VOID', 'TIMEDOUT'];

// appliquer le résultat d'une charge Tap (utilisé par verifier ET webhook)
// retourne le statut final du paiement
async function appliquerResultatCharge(tapCharge, paiement, commande) {

    // déjà traité (reussi / echoue / annule) -> on ne refait rien
    if (paiement.statut !== 'en_attente') {
        if (tapCharge.status === 'CAPTURED' && paiement.statut === 'annule') {
            // le client a payé un ancien lien -> argent encaissé, à rembourser
            console.error(`[PAIEMENT] charge ${tapCharge.id} capturée sur un paiement annulé (commande ${commande.id}) -> remboursement manuel`);
        }
        return paiement.statut;
    }

    if (tapCharge.status === 'CAPTURED') {
        // montant / devise / commande incohérents -> on NE valide PAS la commande
        if (!chargeCorrespond(tapCharge, paiement, commande)) {
            await Paiement.updateStatus(paiement.id, 'echoue', {
                message_erreur: `Charge capturée incohérente (${tapCharge.amount} ${tapCharge.currency}, attendu ${commande.total_prix} KWD) - remboursement manuel requis`
            });
            console.error(`[PAIEMENT] incohérence charge ${tapCharge.id} / commande ${commande.id}`);
            return 'echoue';
        }

        // "prendre" le paiement : si un autre appel l'a déjà traité, on s'arrête
        const pris = await Paiement.changerStatutSiEnAttente(paiement.id, 'reussi', tapCharge.reference?.payment);
        if (!pris) {
            const actuel = await Paiement.findById(paiement.id);
            return actuel.statut;
        }

        // commande -> payee seulement si encore en_attente
        const commandePayee = await Commande.marquerPayee(commande.id,paiement.montant);
        if (!commandePayee) {
            await Paiement.updateStatus(paiement.id, 'echoue', {
                message_erreur: 'Commande plus en attente au moment du paiement - remboursement manuel requis'
            });
            console.error(`[PAIEMENT] commande ${commande.id} plus en attente, charge ${tapCharge.id} à rembourser`);
            return 'echoue';
        }

        await Panier.clearPanier(commande.user_id);
        return 'reussi';
    }

    if (STATUTS_TAP_ECHEC.includes(tapCharge.status)) {
        await Paiement.changerStatutSiEnAttente(paiement.id, 'echoue', tapCharge.reference?.payment);
        return 'echoue';
    }

    return 'en_attente';   // INITIATED etc. : on attend
}


//initier un paiement 
exports.initierPaiement = async (req,res)=>{
    // Tap désactivé : aucune nouvelle charge ne doit être créée
    if (!TAP_ACTIF) {
        return res.status(503).json({
            success : false,
            message : 'Paiement par carte (Tap) indisponible'
        });
    }

    try {

        const userId = req.userId; // Du middleware auth
        // Sans destructuration (équivalent) const commande_id = req.body.commande_id;
        const { commande_id } = req.body; 

        // chercher la commande
        const commande = await Commande.findById(commande_id,userId);

        if(!commande){
            return res.status(404).json({
                success : false,
                message : 'commande non trouvee'
            });
        }

        // on ne paie qu'une commande encore en attente (pas annulée, pas déjà payée)
        if(commande.status !== 'en_attente' || commande.est_annulee){
            return res.status(400).json({
                success : false,
                message : 'cette commande ne peut plus être payée'
            });
        }

        // le panier a changé depuis la validation de la commande ?
        const totaux = await Panier.getTotal(userId);
        if (enCentimes(totaux.total) !== enCentimes(commande.sous_total)) {
            return res.status(409).json({
                success : false,
                code : 'PANIER_MODIFIE',
                message : 'votre panier a changé, veuillez revalider la commande'
            });
        }

        // verifier que la commande n'est pas déja payée
        const alreadyPaid = await Paiement.isCommandePaid(commande_id);//,userId);
        if(alreadyPaid){
            return res.status(400).json({
                success : false,
                message : 'cette commande a déja été payée'
            });
        }

        // un seul lien de paiement valable à la fois : on annule les précédents
        await Paiement.annulerPaiementsEnAttente(commande_id);

        // chercher les info d'utilisateur
        const user = await User.findById(userId);

        // creer un enregistrement de paiement en attente
        const paiementId = await Paiement.create({
            commande_id, 
            montant : parseFloat(commande.total_prix) ,
            methode_paiement: 'carte_bancaire_en_ligne',
            statut : 'en_attente',
            // transaction_id: tapCharge.id,          
            // reference_externe: tapCharge.reference?.payment  
        });

        // creer un charge Tap
        const chargeData = tapService.buildChargeObject({
            commande_id,
            numero_commande : commande.numero_commande,
            total_prix: commande.total_prix,
            user
        });

        // envoie à API Tap et chercher la reponse
        // dans ce cas
        // tapCharge contient id status transaction:{url} reference:{payment} ....
        const tapCharge = await tapService.createCharge(chargeData);

        // Valider AVANT d'accéder
        if (!tapCharge.transaction?.url) {
            throw new Error('URL de paiement manquante dans la réponse Tap');
        }



        //mettre à jour le paiement avec l'in de transaction tap
        await Paiement.updateStatus(paiementId , 'en_attente' ,{
            transaction_id : tapCharge.id,
            reference_externe : tapCharge.reference?.transaction
        });

        res.status(200).json({
            success : true,
            data :{
                paiement_id : paiementId,
                tap_charge_id : tapCharge.id,
                payment_url : tapCharge.transaction.url,
                redirect_url : tapCharge.transaction.url
            }
        });
        
    } catch (error) {
        console.error('Erreur initiation paiement:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Erreur lors de initiation du paiement'
        });
    }
};

// verifier le status d'un paiement
exports.verifierPaiement = async(req,res) =>{
    try {
        const userId = req.userId;
        const {tap_id} = req.params;



        // chercher le paiement depuis notre base 
        const paiement = await Paiement.findByTransactionId(tap_id);
        if(!paiement){
            return res.status(404).json({
                success : false ,
                message : 'paiement non trouvé'
            });
        }

        // verfier que la commande appartient à utilisateur
        const commande = await Commande.findById(paiement.commande_id,userId);
        if(!commande){
            return res.status(403).json({
                success : false,
                message : 'acces non autorisé'
            });
        }

        // seulement maintenant on interroge Tap
        const tapCharge = await tapService.retrieveCharge(tap_id);

        const nouveauStatut = await appliquerResultatCharge(tapCharge, paiement, commande);

        res.status(200).json({
            success : true,
            data : {
                statut : nouveauStatut,
                tap_status : tapCharge.status,
                commande_id : paiement.commande_id,
                montant : paiement.montant
            }
        });
    } catch (error) {
        console.error('Erreur vérification paiement:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la vérification du paiement'
        });
    }
};


// Webhook Tap (appelé par Tap lors d'un événement)
exports.webhookTap = async (req, res) => {
    try {
        const signature = req.headers['x-tap-signature'];
        const payload = req.body;

        // Vérifier la signature (sécurité)
        if (!tapService.verifyWebhookSignature(payload, signature)) {
            return res.status(401).json({ 
                success: false, 
                message: 'Signature invalide' 
            });
        }

        console.log('Webhook Tap reçu:', payload);

        // Traiter l'événement
        if (payload.object === 'charge') {
            const chargeId = payload.id;
            // const status = payload.status;

            // chercher le paiement
            const paiement = await Paiement.findByTransactionId(chargeId);
            if (!paiement) {
                console.log('Paiement non trouvé pour charge:', chargeId);
                return res.status(200).json({ success: true });
            }

            // Mapper le statut
            // let nouveauStatut = 'en_attente';
            // if (status === 'CAPTURED') {
            //     nouveauStatut = 'reussi';
            //     // Mettre à jour le statut de la commande
            //     await Commande.updateStatus(paiement.commande_id, 'payee');

            // source de vrité = l'API Tap , pas le corps du webHook
            const tapCharge = await tapService.retrieveCharge(chargeId);

            // cherche userId depuis la commande
            const userId = await Commande.getUserIdByCommandeId(paiement.commande_id);
            const commande = await Commande.findById(paiement.commande_id, userId);
            if (!commande) {
                return res.status(200).json({ success: true });
            }
            
            let nouveauStatut = await appliquerResultatCharge(tapCharge, paiement, commande);
            console.log(`Webhook Tap: paiement ${paiement.id} statut mis à jour: ${nouveauStatut}`);
            // if(userId){
            //     await Panier.clearPanier(userId);
            // }
            // } else if (status === 'FAILED') {
            //     nouveauStatut = 'echoue';
            // }

            // Mettre à jour le paiement
            // await Paiement.updateStatus(paiement.id, nouveauStatut, {
            //     reference_externe: payload.reference?.payment
            // });

            console.log(`Paiement ${paiement.id} mis à jour: ${nouveauStatut}`);
        }

        res.status(200).json({ success: true });

    } catch (error) {
        console.error('Erreur webhook Tap:', error);
        res.status(500).json({ success: false });
    }
};

//chercher l'historique des paiements
exports.getMesPaiements = async (req,res) =>{
    try {
        const userId = req.userId;
        const paiements = await Paiement.findByUserId(userId);

        res.status(200).json({
            success : true,
            data : paiements
        })
    } catch (error) {
        console.error('Erreur chercher paiements:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de chercher des paiements'
        });
    }
};

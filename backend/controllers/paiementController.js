const Commande = require('../models/Commande');
const Paiement = require('../models/Paiement');
const User = require('../models/User');
const tapService = require('../services/tapService');
const Panier = require('../models/Panier');


//initier un paiement 
exports.initierPaiement = async (req,res)=>{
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

        // verifier que la commande n'est pas déja payée
        const alreadyPaid = await Paiement.isCommandePaid(commande_id);//,userId);
        if(alreadyPaid){
            return res.status(404).json({
                success : false,
                message : 'cette commande a déja été payée'
            });
        }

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

        // chercher les détailes de la charge depuis tap
        const tapCharge = await tapService.retrieveCharge(tap_id);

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

        // mapper le statut tap vers notre status
        let nouveauStatut = 'en_attente';
        if(tapCharge.status === 'CAPTURED'){
            nouveauStatut = 'reussi';
            // mettre à jour le statut de la commande 
            await Commande.updateStatus(paiement.commande_id ,'payee')
            
            //vider le panier après paiement réussi
            await Panier.clearPanier(userId);

        }else if(tapCharge.status === 'FAILED'){
            nouveauStatut ='echoue';
        }

        // mettre à jour le statut du paiement 
        await Paiement.updateStatus(
                            paiement.id ,
                            nouveauStatut , 
                            {
                                reference_externe : tapCharge.reference?.payment
                            }
                        );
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
        const status = payload.status;

        // chercher le paiement
        const paiement = await Paiement.findByTransactionId(chargeId);
        if (!paiement) {
            console.log('Paiement non trouvé pour charge:', chargeId);
            return res.status(200).json({ success: true });
        }

        // Mapper le statut
        let nouveauStatut = 'en_attente';
        if (status === 'CAPTURED') {
            nouveauStatut = 'reussi';
            // Mettre à jour le statut de la commande
            await Commande.updateStatus(paiement.commande_id, 'payee');

            // cherche userId depuis la commande
            const userId = await Commande.getUserIdByCommandeId(paiement.commande_id);
            if(userId){
                await Panier.clearPanier(userId);
            }
        } else if (status === 'FAILED') {
            nouveauStatut = 'echoue';
        }

        // Mettre à jour le paiement
        await Paiement.updateStatus(paiement.id, nouveauStatut, {
            reference_externe: payload.reference?.payment
        });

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

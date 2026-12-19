const { validationResult } = require('express-validator');
const Commande = require('../models/Commande');
const Paiement = require('../models/Paiement');
const paypalService = require('../services/paypalService');
const {
    enCentimes,
    ErreurPaiement,
    verifierCommandePayable,
    finaliserPaiementReussi,
    marquerEchoue
} = require('../services/paiementCommun');

// la capture PayPal correspond-elle bien à CE paiement et à CETTE commande ?
const captureCorrespond = (ordre, capture, paiement, commande) => {
    const customId = capture.custom_id ?? ordre.purchase_units?.[0]?.custom_id;
    return ordre.id === paiement.transaction_id &&
        capture.amount?.currency_code === 'EUR' &&
        (customId === undefined || String(customId) === String(commande.id)) &&
        enCentimes(capture.amount?.value) === enCentimes(paiement.montant) &&
        enCentimes(paiement.montant) === enCentimes(commande.total_prix);
};


// initier un paiement PayPal : crée l'ordre et renvoie le lien PayPal
exports.initierPaypal = async (req, res) => {
    
    const erreurs = validationResult(req);
    if (!erreurs.isEmpty()) {
        return res.status(400).json({ success : false, error : erreurs.array() });
    }

    try {
        const userId = req.userId;
        const { commande_id } = req.body;

        // mêmes règles que Tap : commande à l'utilisateur, en attente, panier inchangé, pas déjà payée
        const commande = await verifierCommandePayable(commande_id, userId);

        // créer l'ordre chez PayPal (montant lu en base)
        const ordre = await paypalService.creerOrdre({
            commande_id : commande.id,
            numero_commande : commande.numero_commande,
            montant : commande.total_prix
        });

        const lien = paypalService.lienApprobation(ordre);
        if (!ordre.id || !lien) {
            throw new Error('Lien de paiement PayPal manquant dans la réponse');
        }

        // un seul paiement valable à la fois : on annule les précédents
        await Paiement.annulerPaiementsEnAttente(commande.id);

        // enregistrer le paiement en attente, relié à l'ordre PayPal
        const paiementId = await Paiement.create({
            commande_id : commande.id,
            montant : parseFloat(commande.total_prix),
            methode_paiement : 'paypal',
            statut : 'en_attente',
            transaction_id : ordre.id
        });

        res.status(200).json({
            success : true,
            data : {
                paiement_id : paiementId,
                paypal_order_id : ordre.id,
                redirect_url : lien
            }
        });

    } catch (error) {
        if (error instanceof ErreurPaiement) {
            return res.status(error.status).json({
                success : false,
                ...(error.code && { code : error.code }),
                message : error.message
            });
        }
        console.error('Erreur initiation PayPal:', error);
        res.status(500).json({
            success : false,
            message : 'Erreur lors de l\'initiation du paiement PayPal'
        });
    }
};


// capturer le paiement au retour de PayPal (page /paiement/paypal/retour)
// on vérifie TOUT avant de capturer : si quelque chose ne va pas, aucun argent n'est pris
exports.capturerPaypal = async (req, res) => {
    const erreurs = validationResult(req);
    if (!erreurs.isEmpty()) {
        return res.status(400).json({ success : false, error : erreurs.array() });
    }

    try {
        const userId = req.userId;
        const { order_id } = req.body;

        // le paiement PayPal relié à cet ordre
        const paiement = await Paiement.findByTransactionId(order_id);
        if (!paiement || paiement.methode_paiement !== 'paypal') {
            return res.status(404).json({ success : false, message : 'paiement non trouvé' });
        }

        // la commande doit appartenir à l'utilisateur connecté
        const commande = await Commande.findById(paiement.commande_id, userId);
        if (!commande) {
            return res.status(403).json({ success : false, message : 'acces non autorisé' });
        }

        // même format de réponse que la vérification Tap (page PaymentSuccess)
        const repondre = (statut) => res.status(200).json({
            success : true,
            data : {
                statut,
                commande_id : paiement.commande_id,
                montant : paiement.montant
            }
        });

        // déjà traité (reussi / echoue / annule) : on ne capture pas une 2e fois
        if (paiement.statut !== 'en_attente') {
            return repondre(paiement.statut);
        }

        // commande plus payable (annulée, déjà payée...) : on NE capture PAS
        if (commande.status !== 'en_attente' || commande.est_annulee) {
            await Paiement.changerStatutSiEnAttente(paiement.id, 'annule');
            return repondre('annule');
        }

        // capture : c'est ici que l'argent est pris
        let ordre;
        try {
            ordre = await paypalService.capturerOrdre(order_id);
        } catch (error) {
            if (error.paypalIssue === 'ORDER_ALREADY_CAPTURED') {
                // déjà capturé (ex: plantage juste après la capture) : on relit l'ordre et on continue
                ordre = await paypalService.recupererOrdre(order_id);
            } else if (error.paypalStatus === 422) {
                // refus PayPal (moyen de paiement refusé, ordre non approuvé...) : aucun argent pris
                await marquerEchoue(paiement.id, `Capture PayPal refusée (${error.paypalIssue || 'raison inconnue'})`);
                return repondre('echoue');
            } else {
                throw error;
            }
        }

        const capture = ordre.purchase_units?.[0]?.payments?.captures?.[0];

        if (capture?.status === 'COMPLETED') {
            // montant / devise / commande incohérents -> on NE valide PAS la commande
            if (!captureCorrespond(ordre, capture, paiement, commande)) {
                await marquerEchoue(paiement.id,
                    `Capture PayPal incohérente (${capture.amount?.value} ${capture.amount?.currency_code}, attendu ${commande.total_prix} EUR) - remboursement manuel requis`);
                console.error(`[PAIEMENT] incohérence capture PayPal ${capture.id} / commande ${commande.id}`);
                return repondre('echoue');
            }

            // paiement -> reussi, commande -> payee, panier vidé
            const statut = await finaliserPaiementReussi(paiement, commande, capture.id);
            return repondre(statut);
        }

        if (capture?.status === 'PENDING') {
            // PayPal encaissera plus tard : on garde le paiement en attente, avec la référence de capture
            await Paiement.changerStatutSiEnAttente(paiement.id, 'en_attente', capture.id);
            console.warn(`[PAIEMENT] capture PayPal ${capture.id} en attente : ${capture.status_details?.reason || 'raison inconnue'}`);
            return repondre('en_attente');
        }

        // DECLINED, FAILED... : pas d'argent pris
        await marquerEchoue(paiement.id, `Capture PayPal ${capture?.status || 'sans résultat'}`);
        return repondre('echoue');

    } catch (error) {
        console.error('Erreur capture PayPal:', error);
        res.status(500).json({
            success : false,
            message : 'Erreur lors de la vérification du paiement PayPal'
        });
    }
};

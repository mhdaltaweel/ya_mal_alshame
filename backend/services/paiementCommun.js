const Commande = require('../models/Commande');
const Paiement = require('../models/Paiement');
const Panier = require('../models/Panier');

// logique commune à tous les moyens de paiement (PayPal aujourd'hui)
// mêmes règles que dans paiementController.js (Tap, désactivé et laissé tel quel)

// comparer des montants sans erreur d'arrondi (DECIMAL(10,2) en base)
const enCentimes = (montant) => Math.round(Number(montant) * 100);

// erreur "attendue" : porte le code HTTP et le message à renvoyer au client
class ErreurPaiement extends Error {
    constructor(status, message, code){
        super(message);
        this.status = status;
        this.code = code;
    }
}

// la commande peut-elle être payée par cet utilisateur ? -> retourne la commande
async function verifierCommandePayable(commande_id, userId){
    const commande = await Commande.findById(commande_id, userId);
    if (!commande) {
        throw new ErreurPaiement(404, 'commande non trouvee');
    }

    // on ne paie qu'une commande encore en attente (pas annulée, pas déjà payée)
    if (commande.status !== 'en_attente' || commande.est_annulee) {
        throw new ErreurPaiement(400, 'cette commande ne peut plus être payée');
    }

    // le panier a changé depuis la validation de la commande ?
    const totaux = await Panier.getTotal(userId);
    if (enCentimes(totaux.total) !== enCentimes(commande.sous_total)) {
        throw new ErreurPaiement(409, 'votre panier a changé, veuillez revalider la commande', 'PANIER_MODIFIE');
    }

    if (await Paiement.isCommandePaid(commande.id)) {
        throw new ErreurPaiement(400, 'cette commande a déja été payée');
    }

    return commande;
}

// paiement confirmé par le prestataire : paiement -> reussi, commande -> payee, panier vidé
// retourne le statut final du paiement
async function finaliserPaiementReussi(paiement, commande, referenceExterne){
    // "prendre" le paiement : si un autre appel l'a déjà traité, on s'arrête
    const pris = await Paiement.changerStatutSiEnAttente(paiement.id, 'reussi', referenceExterne);
    if (!pris) {
        const actuel = await Paiement.findById(paiement.id);
        return actuel.statut;
    }

    // commande -> payee seulement si encore en_attente (et même montant)
    const commandePayee = await Commande.marquerPayee(commande.id, paiement.montant);
    if (!commandePayee) {
        await Paiement.updateStatus(paiement.id, 'echoue', {
            message_erreur : 'Commande plus en attente au moment du paiement - remboursement manuel requis'
        });
        console.error(`[PAIEMENT] commande ${commande.id} plus en attente, paiement ${paiement.id} à rembourser`);
        return 'echoue';
    }

    await Panier.clearPanier(commande.user_id);
    return 'reussi';
}

// passer un paiement en echoue (seulement s'il est encore en attente) en gardant la raison
async function marquerEchoue(paiementId, message){
    const pris = await Paiement.changerStatutSiEnAttente(paiementId, 'echoue');
    if (pris && message) {
        await Paiement.updateStatus(paiementId, 'echoue', { message_erreur : message });
    }
    return pris;
}

module.exports = {
    enCentimes,
    ErreurPaiement,
    verifierCommandePayable,
    finaliserPaiementReussi,
    marquerEchoue
};

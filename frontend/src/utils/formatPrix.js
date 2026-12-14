// formater un montant en euros, format français : 12,50 €
const formateur = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });

export const formatPrix = (montant) => formateur.format(parseFloat(montant || 0));

export default formatPrix;

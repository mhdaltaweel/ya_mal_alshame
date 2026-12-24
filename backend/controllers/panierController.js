const Panier = require('../models/Panier');
const Produit = require('../models/Produit');

// quantité acceptée : un nombre entier de 1 à 99
// retourne le nombre à utiliser, ou null si la valeur est refusée ("-9abc", 0.4, "abc"...)
const lireQuantite = (valeur) => {
    const q = Number(valeur);
    return Number.isInteger(q) && q >= 1 && q <= 99 ? q : null;
};

// chercher le apnier de l'utilisateur
exports.getPanier = async (req, res) =>{
    try {
        const userId = req.userId;

        const items = await Panier.getPanierItmes(userId);
        const totaux = await Panier.getTotal(userId);

        res.status(200).json({
            success: true,
            data : {
                items,
                totaux
            }
        });

    } catch (error) {
        console.error('Erreur lors de la recuperation du panier :', error);
        res.status(500).json({
            success : false,
            message : "Erreur lors de la recuperation du panier"
        });
    }
};

// ajouter un produit au panier 
exports.addToPanier = async (req,res) =>{
    try {
        const userId = req.userId;
        const {produit_id } = req.body;
        const quantite = lireQuantite(req.body.quantite);

        // validation
        if(!produit_id || !quantite  ){
            return res.status(400).json({
                success : false , 
                message :'donnees invalides'
            });
        }

        // verifier que le produit existe et est disponible
        const produit = await Produit.findById(produit_id);
        if(!produit){
            return res.status(400).json({
                success : false , 
                message :'produit non trouvé ou non disponible'
            });
        }
        //ajouter au panier 
        await Panier.addItem(
            userId,
            produit_id,
            produit.nom,
            parseInt(quantite),
            parseFloat(produit.prix)
        );

        // chercher le panier mis à jour
        const items = await Panier.getPanierItmes(userId);
        const totaux = await Panier.getTotal(userId);
        res.status(200).json({
            success : true,
            data : {
                items,
                totaux
            }
        });
    } catch (error) {
        console.error('Erreur lors ajouter au panier :', error);
        res.status(500).json({
            success : false,
            message : "Erreur lors ajouter au panier"
        });
    }
};

// modifie la quantité d'un item
exports.updateQuantite = async (req , res) => {
    try {
        const userId = req.userId;
        const {itemId} = req.params;
        const quantite = lireQuantite(req.body.quantite);

        // validation
        if(!quantite ){
            return res.status(400).json({
                success : false , 
                message :'quantité invalides'
            });
        }

        // verifier que item appartient à utilisateur
        const isOwner = await Panier.verifyOwnership(userId,itemId);
        if(!isOwner){
            return res.status(403).json({
                success : false , 
                message :'acces non autorisé'
            });
        }

        // mettre à jour la quantité
        const updated = await Panier.updateQuantite(userId, itemId ,quantite);
        if(!updated){
            return res.status(404).json({
                success : false , 
                message :'item non trouvé'
            });
        }

        // chercher le panier mis à jour
        const items = await Panier.getPanierItmes(userId);
        const totaux = await Panier.getTotal(userId);
        res.status(200).json({
            success : true,
            message : 'quantite mise à jour',
            data : {
                items,
                totaux
            }
        });
    } catch (error) {
        console.error('Erreur lors ajouter au panier :', error);
        res.status(500).json({
            success : false,
            message : "Erreur lors ajouter au panier"
        });
    }
};

// supprimer un itme du panier
exports.removeFromPanier = async (req, res) => {
    try {
        const userId = req.userId;
        const {itemId} = req.params;

        // verifie que item appartient à utilisateur
        const isOwner = await Panier.verifyOwnership(userId, itemId);
        if(!isOwner){
            return res.status(403).json({
                success : false,
                message :'acces non autorisé'
            });
        }

        // supprimer item
        const removed = await Panier.removeItem(userId, itemId);
        if(!removed){
            return res.status(403).json({
                success : false,
                message :'item non trouvé'
            });
        }

        // chercher le panier mis à jour
        const items = await Panier.getPanierItmes(userId);
        const totaux = await Panier.getTotal(userId);
        res.status(200).json({
            success : true,
            message : 'produit retiré du panier',
            data : {
                items,
                totaux
            }
        });
    } catch (error) {
        console.error('Erreur lors de la suppression :', error);
        res.status(500).json({
            success : false,
            message : "Erreur lors de la suppression"
        });        
    }
};

//vider tous le panier 
exports.clearPanier = async (req,res) => {
    try {
        const userId = req.userId;
        await Panier.clearPanier(userId);

        res.status(200).json({
            success : true,
            message : 'panier vide',
            data :{
                items :[],
                totaux : {nombre_items : 0 , quantite_totale : 0 , total : 0 }
            }
        });
    } catch (error) {
        console.error('Erreur lors du vidage du panier :', error);
        res.status(500).json({
            success : false,
            message : "Erreur lors du vidage du panier "
        });        
    }
};
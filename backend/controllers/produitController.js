const Produit = require('../models/Produit');

// chercher tous les porduits
exports.getAllProduits = async (req,res) => {
    try {
        const {categorie} = req.query;
        let produit;
        if(categorie){
            produit = await Produit.findByCategory(categorie);
        }else{
            produit = await Produit.findAll();
        }
        res.status(200).json({
            success: true,
            count: produit.length,
            data: produit
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des produit:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des produits'
        });
    } 
};

// chercher un produit par id 
exports.getProduitById = async (req, res) =>{
    try {
        const {id} = req.params;
        const produit = await Produit.findById(id);
        if(!produit){
            return res.status(404).json({
                success : false,
                message : 'produit non trouvé'
            });
        }
        res.status(200).json({
            success : true,
            data :produit
        })
    } catch (error) {
        console.error('Erreur lors de la récupération du plat:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};

// chercher le produit populaire à FAIRE
exports.getPopularProduits = async (req, res) => {
    try {
        // A IMPLEMENTER PLUS TARD
    } catch (error) {
        console.error('Erreur lors de la récupération des produits populaires:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des produits populaires'
        });
    }
};

// recherche des produits par nom
exports.searchProduits = async (req, res) => {
    try {
        const {q} = req.query;
        if(!q || q.trim() === ''){
            return res.status(400).json({
                success: false,
                message: 'le terme de recherche est requis'
            });
        }
        const produits = await Produit.search(q);
        res.status(200).json({
            success: true,
            count: produits.length,
            data: produits
        });
    } catch (error) {
        console.error('Erreur lors de la recherche des produits:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la recherche des produits'
        });
    }
};
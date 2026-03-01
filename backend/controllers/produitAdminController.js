const Produit = require('../models/Produit');
const Category = require('../models/Category');

// Admin + SuperAdmin chercher tous les produit (meme indisponibles)
exports.getAllProduitsAdmin = async (req ,res) => {
    try {
        const produits = await Produit.findAllAdmin();
        res.status(200).json({
            success :true,
            count : produits.length,
            data : produits
        });
    } catch (error) {
        console.error('error lors de la recupreation des produits',error);
        res.status(500).json({
            success: false,
            message: 'error lors de la recupreation des produits'
        });
    };
};

// Admin + SuperAdmin détails d'un produit par ID (meme indisponible)
exports.getProduitDetailsAdmin = async (req , res) =>{
    try {
        const {id} = req.params;
        const produit = await Produit.findByIdAdmin(id);

        if(!produit){
            return res.status(404).json({
                success : false,
                message : 'produit non trouvé'
            });
        }

        res.status(200).json({
            success : true,
            data : produit
        })
    } catch (error) {
        console.error('error lors de la recupreation des produits',error);
        res.status(500).json({
            success: false,
            message: 'error lors de la recupreation des produits'
        });
    }
};

// Admin + SuperAdmin change availibility
exports.changeAvailability = async (req , res) => {
    try {
        const {id} = req.params;
        const nouvelEtat = await Produit.changeAvailability(id);
        res.status(200).json({
            success : true,
            message : nouvelEtat ? 'Produit activé' : 'Produit desactivé',
            data : {est_disponible : nouvelEtat } 
        });
    } catch (error) {
        console.error('error lors de la recupreation des produits',error);
        res.status(500).json({
            success: false,
            message: error.message || 'error lors de la recupreation des produits'
        });
    }
};

// SuperAdmin creer un produit
exports.createProduit = async (req , res) => {
    try {
        const {nom ,description ,prix ,image ,categorie_id} = req.body;

        // validation des champs
        if(!nom || !prix || !categorie_id){
            return res.status(400).json({
                success : false,
                message : 'Nom  prix et catégorie sont obligatoires'
            });
        }

        if(prix <= 0){
            return res.status(400).json({
                success : false,
                message : 'prix doit etre superieur a 0'
            });
        }

        // verifier qie la catégorie existe 
        const categorie = await Category.findById(categorie_id);
        if(!categorie){
            return res.status(404).json({
                success : false,
                message : 'catégorie non trouvée'
            });
        }

        // creation du produit
        // produit id car c'est l'id de produit inserted dans create
        // result.insertId de models produit mysql2
        // retourne juste le nombre : 42 comme id par exemple
        const produitId = await Produit.create({
            nom,
            description,
            prix,
            image,
            categorie_id
        });

        res.status(201).json({
            success : true,
            message : 'produit cree',
            data : { id : produitId} // data: { id : 42 }
        });

    } catch (error) {
        console.error('error lors de la creation des produits',error);
        res.status(500).json({
            success: false,
            message: error.message || 'error lors de la creation des produits'
        });
    }
};

//SuperAdmin modifier un produit complet
exports.updateProduit = async (req,res) =>{
    try {
        const {id} = req.params;
        const produitData = req.body;
        const adminId = req.userId;

        await Produit.update(id , produitData , adminId);

        // retourner le produit mis à jour
        const produit = await Produit.findByIdAdmin(id);
        res.status(200).json({
            success : true,
            message : 'produit mis à jour avec success',
            data : produit
        });

    } catch (error) {
        console.error('error lors de la mise à jour des produits',error);
        res.status(400).json({
            success: false,
            message: error.message || 'error lors de la mise à jour des produits'
        });
    }
};

// SuperAdmin supprimer un produit
exports.deleteProduit = async (req,res) =>{
    try {
        const {id} = req.params;

        await Produit.delete(id);

        res.status(200).json({
            success : true,
            message : 'produit supprimé avec success'
        });
    } catch (error) {
        console.error('error lors de la suppression des produits',error);
        res.status(400).json({
            success: false,
            message: error.message || 'error lors de la suppression des produits'
        });
    }
};

// SuperAdmin changer le prix
exports.updatePrix = async (req,res) =>{
    try {
        const {id} = req.params;
        const {nouveauPrix} = req.body;
        const adminId = req.userId;

        if(!nouveauPrix || nouveauPrix <= 0){
            return res.status(400).json({
                success : false,
                message : 'prix doit etre superieur a 0'
            });
        }

        await Produit.updatePrix(id , nouveauPrix , adminId);
        res.status(200).json({
            success : true,
            message : 'prix mis à jour avec success'
        });
    } catch (error) {
        console.error('error lors de la mise à jour des produits',error);
        res.status(400).json({
            success: false,
            message: error.message || 'error lors de la mise à jour des produits'
        });
    }
};

//SuperAdmin definir une promotion
exports.setPromotion = async (req,res) =>{
    try {
        const {id} = req.params;
        const promoData = req.body;
        const adminId = req.userId;

        //validation minimale
        if(!promoData.prix_promo && !promoData.pourcentage_reduction){
            return res.status(400).json({
                success : false,
                message : 'prix_promo et pourcentage_reduction sont obligatoire'
            });
        }

        await Produit.setPromotion(id , promoData , adminId);

        //retourner le produit mis à jour
        const produit = await Produit.findByIdAdmin(id);
        res.status(200).json({
            success : true,
            message : 'promotion mis à jour avec success',
            data : produit
        });
    } catch (error) {
        console.error('error lors de la mise à jour des produits',error);
        res.status(400).json({
            success: false,
            message: error.message || 'error lors de la mise à jour des produits'
        });
    }
};

//SuperAdmin supprimer une promotion
exports.removePromotion = async (req,res) =>{
    try {
        const {id} = req.params;
        const adminId = req.userId;

        await Produit.removePromotion(id , adminId);

        res.status(200).json({
            success : true,
            message : 'promotion supprimé avec success'
        });
    } catch (error) {
        console.error('error lors de la suppression des produits',error);
        res.status(400).json({
            success: false,
            message: error.message || 'error lors de la suppression des produits'
        });
    }
};

// Admin + SuperAdmin lister les categories pour forumlaire
exports.getAllCategories = async (req , res) => {
    try {
        const categories = await Category.findAll();
        res.status(200).json({
            success : true,
            data : categories
        });
    } catch (error) {
        console.error('error lors chercher de les categories',error);
        res.status(500).json({
            success: false,
            message: error.message || 'error lors chercher de les categories'
        });
    }
};

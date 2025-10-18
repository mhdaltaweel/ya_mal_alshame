const Category = require('../models/Category');

// chercher toutes les catégories avec le nombre de produits
exports.getAllCategoriesWithPlatCount = async (req, res) => {
    try {
        const categories = await Category.findAllCategoriesWithProduitsCount();
        res.status(200).json({
            success:true,
            count:categories.length,
            data: categories
        });
    } catch (error) {
        console.error('error lors de la recupreation des categories',error);
        res.status(500).json({
            success: false,
            message: 'error lors de la recupreation des categories'
        });
    }
};

// chercher une catégorie par ID
exports.getCategorieById = async (req, res) =>{
    try {
        const {id} = req.params;
        const categorie = await Category.findById(id);
        if(!categorie){
            return res.status(404).json({
                success : false,
                message : 'catégorie non trouvée'
            });
        }
        res.status(200).json({
            success:true,
            data:categorie
        });
        res.status()
    } catch (error) {
        console.error('error lors de la recupreation des categories',error);
        res.status(500).json({
            success: false,
            message: 'error serveur'
        });
        
    }
};
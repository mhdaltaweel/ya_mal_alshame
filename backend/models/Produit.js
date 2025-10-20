const db = require('../config/database');

class Produit{

    //chercher tous les produit dispo
    static async findAll(){
        const query =`
        SELECT p.id , p.nom ,p.description , p.prix , p.image , 
                c.nom as categorie_nom , c.image as categorie_image
        FROM produits p 
        INNER JOIN categories c ON p.categorie_id = c.id
        WHERE p.est_disponible = TRUE AND c.est_actif = TRUE
        ORDER BY c.ordre_affichage ASC , p.id ASC
        `;
        const [rows] = await db.execute(query);
        return rows;
    }

    // chercher les produit par categorie 
    static async findByCategory(catergorieId){
        const query = `
        SELECT p.id , p.nom ,p.description , p.prix , p.image ,
                c.nom as categorie_nom , c.image as categorie_image
        FROM produits p
        INNER JOIN categories c ON p.categorie_id = c.id
        WHERE p.categorie_id = ? AND p.est_disponible = TRUE AND c.est_actif = TRUE
        `;
        const [rows] = await db.execute(query, [catergorieId]);
        return rows;
    }

    // chercher un produit par ID avec les infos de la categorie
    static async findById(id){
        const query = `
        SELECT p.id , p.nom ,p.description , p.prix , p.image ,
                c.nom as categorie_nom , c.image as categorie_image
        FROM produits p
        INNER JOIN categories c ON p.categorie_id = c.id
        WHERE p.id = ? AND p.est_disponible = TRUE AND c.est_actif = TRUE
        `;
        const [rows] = await db.execute(query, [id]);
        return rows[0];
    }

    // chercher les produit papulaire à FAIRE
    static async findPopularProducts(){
        // A IMPLEMENTER PLUS TARD
    }


    // recherche des produites par nom
    static async search(searchTerm){
        const query = `
        SELECT p.id , p.nom ,p.description , p.prix , p.image,
                c.nom as categorie_nom , c.image as categorie_image
        FROM produits p
        INNER JOIN categories c ON p.categorie_id = c.id
        WHERE p.nom LIKE ? AND p.est_disponible = TRUE AND c.est_actif = TRUE
        ORDER BY p.id ASC
        `;
        const [rows] = await db.execute(query,[`%${searchTerm}%`]);
        return rows;
    }

    // creer un nouveau porduit
    static async create(produitData){
        const { nom , description , prix , image , categorie_id } = produitData;
        const query = `
        INSERT INTO produits ( nom , description , prix , image , categorie_id , est_disponible)
        VALUES (?,?,?,?,?,TRUE)
        `;
        const [result] = await db.execute(query,[
            nom,
            description || null,
            prix,
            image || null,
            categorie_id
        ]);
        return result.insertId;
    }

    // verifier si un produit existe et est disponible
    static async isAvailable(id){
        const query =`
            SELECT est_disponible 
            FROM produits 
            WHERE id = ?

        `;

        const [rows] = await db.execute(query , [id]);
        return rows.length > 0 && rows[0].est_disponible === 1 ;
    }

}

module.exports = Produit;
const db = require('../config/database');


class Category {

    // chercher toutes les catégories avtive
    static async findAll(){
        const query = `
        select id , nom, description,image ,ordre_affichage
        from categories
        where est_actif = TRUE
        ORDER By ordre_affichage ASC
        `;
        const [rows] = await db.execute(query);
        return rows;
    }

    // chercher une catégorie par ID
    static async findById(id){
        const query = `
        select * from categories where id = ? and est_actif = TRUE
        `;
        const [rows] = await db.execute(query ,[id]);
        return rows[0];
    }

    // cree une nouvelle catégorie
    static async create(categorieData){
        const {id , nom, description,image ,ordre_affichage} = categorieData;
        const query =`
        INSERT INTO categories ( nom, description,image ,ordre_affichage)
        VALUES(?, ?,? ,?)
        `;
        const[result] = await db.execute(query,[
            nom,
            description || null,
            image || null,
            ordre_affichage || 0
        ]);
        return result.insertId;
    }

    // chercher les catégorie avec le nombre de produits
    static async findAllCategoriesWithProduitsCount(){
        const query =`
        select c.id , c.nom , c.image , c.ordre_affichage,
        count(p.id) as nombre_produit
        from categorie c
        LEFT JOIN produits p ON c.id = p.categorie_id AND est_disponible = TRUE
        WHERE c.est_disponible = TRUE
        GROUP BY c.id ORDER BY c.ordre_affichage ASC
        `;
        const [rows] = await db.execute(query);
        return rows;
    }

}

module.exports = Category;
const db = require('../config/database');

class Panier{

    // creer OU chercher le panier d'un utilisateur 
    static async getOrCreatePanier(userId){
        let query = `
            SELECT id 
            FROM panier 
            WHERE user_id = ?
        `;
        const [rows] = await db.execute(query , [userId] );

        if(rows.length > 0){
            return rows[0].id;
        }

        // creer le nouveau panier
        query = `
        INSERT INTO panier (user_id) VALUES (?)
        `;
        const [result] = await db.execute(query , [userId]);
        return result.insertId;
    }

    // chercher tous les items du panier avec les détails des produits
    static async getPanierItmes(userId){

        const query =`
            SELECT pi.id , pi.produit_id , pi.nom_produit , pi.quantity ,
                pi.prix_unitaire , (pi.quantity * pi.prix_unitaire) AS prix_total ,
                p.image , p.description ,
                c.nom AS categorie_nom
            FROM panier_items pi
            INNER JOIN panier pa ON pi.panier_id = pa.id
            LEFT JOIN produits p ON pi.produit_id = p.id
            LEFT JOIN categories c ON p.categorie_id = c.id
            WHERE pa.user_id = ? 
            ORDER BY pi.created_at DESC
        `;
        const [rows] = await db.execute(query , [userId]);
        return rows ;
    }

    // ajouter un produit au panier
    static async addItem(userId , produitId , nomProduit , quantite , prixUnitaire){
        
        // creer ou chercher un panier via user id ça donne un panierId
        const panierId = await this.getOrCreatePanier(userId);

        //verifier si le produit deja existe dans le panier
        const checkQuery = `
            SELECT id , quantity
            FROM panier_items
            WHERE panier_id = ? AND  produit_id = ?
        `;

        const [existing] = await db.execute(checkQuery , [panierId , produitId]);
        
        // si le produit deja existe donc existing.length > 0
        if(existing.length > 0){
            // update la quantité
            const newQuantite = existing[0].quantity + quantite;
            const updateQuantiteQuery = `
                        UPDATE panier_items
                        SET quantity = ?, updated_at = CURRENT_TIMESTAMP
                        WHERE id = ?
            `;
            await db.execute(updateQuantiteQuery , [newQuantite , existing[0].id]);
            return existing[0].id;
        }else{
            const insertQuery = `
                    INSERT INTO panier_items (panier_id , produit_id , nom_produit , quantity , prix_unitaire )
                    VALUES (?,?,?,?,?)
            `;
            const result = await db.execute(insertQuery , [
                panierId,
                produitId,
                nomProduit,
                quantite,
                prixUnitaire
            ]);
            return result.insertId; // c'est id de AUTO_INCREMENT
        }
    }

    // modifier la quantité d'un item
    static async updateQuantite(userId , itemId , quantite){
        const query =`
            UPDATE panier_items pi
            INNER JOIN panier p ON pi.panier_id = p.id
            SET pi.quantity = ?, pi.updated_at = CURRENT_TIMESTAMP
            WHERE pi.id = ? AND p.user_id = ?
        `;
        const [result] = await db.execute(query , [quantite , itemId , userId]);
        return result.affectedRows > 0 ;
    }

    // supprime un item du apnier 
    static async removeItem(userId,itemId){
        const query = `
            DELETE pi 
            FROM panier_items pi
            INNER JOIN panier p ON pi.panier_id = p.id
            WHERE pi.id = ? AND p.user_id = ?
        `;
        const [result] = await db.execute(query, [itemId , userId]);
        return result.affectedRows > 0 ;
    }

    // vider tous le panier
    static async clearPanier(userId){
        const query = `
            DELETE pi
            FROM panier_items pi
            INNER JOIN panier p ON pi.panier_id = p.id
            WHERE  p.user_id = ?
        `;
        const [result] = await db.execute(query,[userId]);
        return result.affectedRows;
    }

    // calcule le total du panier
    static async getTotal(userId){
        const query =`
            SELECT COUNT(pi.id) AS nombre_items,
                    SUM(pi.quantity) AS quntite_totale,
                    SUM(pi.quantity * pi.prix_unitaire) AS total
            FROM panier_items pi
            INNER JOIN panier p ON pi.panier_id  = p.id
            WHERE p.user_id = ?
        `;
        const [rows] = await db.execute(query , [userId]);
        return rows[0] || {nombre_items : 0 , quntite_totale : 0 , total : 0 };
    }

    // verifier si un item appartient à l'utilisateur
    static async verifyOwnership(userId, itemId){
        const query = `
            SELECT pi.id 
            FROM panier_items pi
            INNER JOIN panier p ON pi.panier_id = p.id
            WHERE pi.id = ? AND p.user_id = ?
        `;
        const [rows] = await db.execute(query, [itemId, userId]);
        return rows.length > 0 ;
    }
}

module.exports = Panier;
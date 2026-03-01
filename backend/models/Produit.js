const db = require('../config/database');

class Produit{

    //chercher tous les produit dispo
    static async findAll(){
        const query =`
        SELECT p.id , p.nom ,p.description , p.prix , p.image , 
                p.prix_promo ,p.pourcentage_reduction ,p.date_debut_promo ,p.date_fin_promo,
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
                p.prix_promo ,p.pourcentage_reduction ,p.date_debut_promo ,p.date_fin_promo,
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
                p.prix_promo ,p.pourcentage_reduction ,p.date_debut_promo ,p.date_fin_promo,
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
                p.prix_promo ,p.pourcentage_reduction ,p.date_debut_promo ,p.date_fin_promo,
                c.nom as categorie_nom , c.image as categorie_image
        FROM produits p
        INNER JOIN categories c ON p.categorie_id = c.id
        WHERE p.nom LIKE ? AND p.est_disponible = TRUE AND c.est_actif = TRUE
        ORDER BY p.id ASC
        `;
        const [rows] = await db.execute(query,[`%${searchTerm}%`]);
        return rows;
    }

    //SuperAdmin creer un nouveau porduit 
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

    //----------------------------------------------------------------------
    // methode ADMIN

    // admin chercher tous les produit (meme indisponibles)
    static async findAllAdmin(){
        const query =`
                    SELECT p.id , p.nom ,p.description , p.prix , p.image , p.est_disponible,
                            p.categorie_id , p.ordre_affichage ,
                            p.prix_promo ,p.pourcentage_reduction ,p.date_debut_promo ,p.date_fin_promo,
                            p.updated_by ,p.updated_at,
                            c.nom as categorie_nom
                    FROM produits p
                    INNER JOIN categories c ON p.categorie_id = c.id
                    ORDER BY c.ordre_affichage ASC , p.id ASC
        `;
        const [rows] = await db.execute(query);
        return rows;
    }

    // Admin chercher un produit par ID (meme indisponible)
    static async findByIdAdmin(id){
        const query = `
        SELECT p.id , p.nom ,p.description , p.prix , p.image , p.est_disponible,
                            p.categorie_id , p.ordre_affichage ,
                            p.prix_promo ,p.pourcentage_reduction ,p.date_debut_promo ,p.date_fin_promo,
                            p.updated_by ,p.updated_at,
                            c.nom as categorie_nom 
                    FROM produits p 
                    INNER JOIN categories c ON p.categorie_id = c.id
                    WHERE p.id = ?
        `;
        const [rows] = await db.execute(query,[id]);
        return rows[0];
    }

    // Admin changer la disponibilite d'un produit
    static async changeAvailability(produitId){
        const query = `
            UPDATE produits
            SET est_disponible = NOT est_disponible
            WHERE id = ?
        `;
        const [result] = await db.execute(query,[produitId]);
        
        if(result.affectedRows === 0 ){
            throw new Error('produit introuvable');
        }

        // retourner le nouveau état de disponibilité
        const [rows] = await db.execute(`
                SELECT est_disponible 
                FROM produits
                WHERE id = ?
            `,[produitId]);
        
            return rows[0].est_disponible;  // retourner 0 ou 1 (false ou true)
    }

    // SuperAdmin modifier le prix
    static async updatePrix(produitId,nouveauPrix,adminId){
        const query = `
            UPDATE produits
            SET prix = ? , updated_by = ?
            WHERE id = ?
        `;
        const [result] = await db.execute(query , [nouveauPrix,adminId,produitId]);

        if(result.affectedRows === 0){
            throw new Error('produit introuvable upadte prix');
        }

        return true;
    }

    // SUperAdmin definir une promotion
    static async setPromotion(produitId, promoData , adminId){
        const {prix_promo,pourcentage_reduction,date_debut_promo,date_fin_promo} = promoData;

        // verifier que le produit existe
        // je dois utilsier findByIdAdmin car findById filter non est_disponible
        const produit = await Produit.findByIdAdmin(produitId);
        if(!produit){
            throw new Error ('produit non trouvé');
        }

        // calculer prix_promo à partir du pourcentage si fourni
        let prixPromoFinal = prix_promo;
        if(pourcentage_reduction && !prix_promo){
            prixPromoFinal = produit.prix * (1 - pourcentage_reduction /100);
            prixPromoFinal = Math.round(prixPromoFinal * 100) / 100;
            // arrondir         ->   Math.round(418.5)  =  419
            // diviser par 100  ->  419 / 100  =  4.19
        }

        // verifier que le prix
        if(prixPromoFinal !=null && prixPromoFinal > produit.prix){
            throw new Error ('le prix de promotion doit etre inferieur au prix normal');
        }

        const query = `
                UPDATE produits
                SET prix_promo = ? , 
                    pourcentage_reduction = ? , 
                    date_debut_promo = ? ,
                    date_fin_promo = ? ,
                    updated_by = ?
                WHERE id = ?
        `;

        const [result] = await db.execute(query ,[prixPromoFinal || null ,
            pourcentage_reduction || null,
            date_debut_promo || null ,
            date_fin_promo || null ,
            adminId ,
            produitId
        ]);

        if(result.affectedRows === 0){
            throw new Error('produit introuvable upadte promotion');
        }
        return true;
    }

    // SuperAdmin
    static async removePromotion(produitId , adminId){
        const query = `
            UPDATE produits
            SET prix_promo = NULL ,
                pourcentage_reduction = NULL ,
                date_debut_promo = NULL ,
                date_fin_promo = NULL ,
                updated_by = ?
            WHERE id = ?
        `;

        const [result] = await db.execute(query , [adminId,produitId]);
        if(result.affectedRows === 0){
            throw new Error('produit introuvable upadte promotion');
        }
        return true;
    }

    //SuperAdmin modifier un produit complet
    static async update(produitId , produitData ,adminId){
        const {nom , description , prix , image , categorie_id ,est_disponible, ordre_affichage} = produitData;
        const query = `
            UPDATE produits
            SET nom = COALESCE(? ,nom) , 
                description = COALESCE(? ,description), 
                prix = COALESCE(?,prix) , 
                image =COALESCE( ?,image) , 
                categorie_id =COALESCE( ? ,categorie_id),
                est_disponible = COALESCE(?,est_disponible) , 
                ordre_affichage = COALESCE(?,ordre_affichage),
                updated_by = ?
            WHERE id = ?
        `;

        const [result] = await db.execute(query , [nom ||null, 
            description ||null, 
            prix ||null, 
            image || null, 
            categorie_id ||null,
            est_disponible !== undefined ? est_disponible : null,
            ordre_affichage !== undefined ? ordre_affichage : null,
            adminId ,produitId]);
        if(result.affectedRows === 0){
            throw new Error('produit introuvable upadte');
        }
        return true;
    }

    // SuperAdmin supprimer un produit
    static async delete(produitId){
        // desactive le produit au lieu de le supprimer 
        // pour preserver l'historique des commandes 
        const query = `
                UPDATE produits
                SET est_disponible = 0
                WHERE id = ?
        `;

        const [result] = await db.execute(query , [produitId]);
        if(result.affectedRows === 0){
            throw new Error('produit introuvable upadte');
        }
        return true;
    }
}

module.exports = Produit;
const db = require('../config/database');

class Commande{

    // generer un numero de commande unique
    static generateNumeroCommande(){
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2,'0');
        const day = String(date.getDate()).padStart(2,'0');
        const hours = String(date.getHours()).padStart(2,'0');
        const minutes = String(date.getMinutes()).padStart(2,'0');
        const random = Math.floor(Math.random()*10000).toString().padStart(4,'0');
        return `CMD-${year}${month}${day}-${hours}${minutes}-${random}`;
    }

    // creer une nouvelle commande 
    static async create(commandeData){
        const {
            user_id, adresse_livraison,
            sous_total, frais_livraison, code_promo_utiliser, montants_reduction, total_prix,
            type_commande,
            instructions_speciales,
            items
        } = commandeData;

        const connection = await db.getConnection();
        try {
            // là ça commance la connection pour faire la transaction
            await connection.beginTransaction();

            // generer le numero de commande
            const numero_commande = this.generateNumeroCommande();

            // inserer la commande
            const query = `
                INSERT INTO commandes (
                numero_commande , user_id, adresse_livraison,
                sous_total , frais_livraison , code_promo_utiliser, montants_reduction,
                total_prix ,
                status , type_commande,
                instructions_speciales ,
                date_commande
                )
                VALUES (? , ?, ?, 
                ? , ? , ?, ?,
                ? ,
                ? , ?,
                ? ,
                NOW())
            `;
            const [commandeResult] = await connection.execute( query,
                [
                    numero_commande,
                    user_id ,
                    adresse_livraison || null,
                    sous_total,
                    frais_livraison,
                    code_promo_utiliser || null,
                    montants_reduction,
                    total_prix,
                    'en_attente',
                    type_commande,
                    instructions_speciales || null
                ]
                
            );
            const commande_id = commandeResult.insertId;

            //inserer les détails de la commande
            for(const item of items){
                await connection.execute(
                    `
                    INSERT INTO details_commandes (
                    commande_id , produit_id , nom_produit, quantite , prix_unitaire,
                    sous_total
                    )
                    VALUES (? , ? , ?, ? , ?,?)
                    `,[
                        commande_id,
                        item.produit_id,
                        item.nom_produit,
                        item.quantite,
                        item.prix_unitaire,
                        item.sous_total
                    ]
                );
            }
            // valider la transaction
            await connection.commit();
            return {commande_id , numero_commande}

        } catch (error) {
            await connection.rollback();
            throw error;
        }finally{
            connection.release();
        }
    }

    // chercher une commande par ID
    static async findById(commandeId, userId){
        const query = `
            SELECT c.* , 
                    u.nom AS user_name,
                    u.prenom AS user_prenom,
                    u.email AS user_mail,
                    u.telephone AS user_telephone
            FROM commandes c JOIN users u ON c.user_id = u.id
            WHERE c.id = ? AND c.user_id = ?
        `;
        const [rows] = await db.execute(query , [commandeId, userId]);
        return rows[0];
    }

    // chercher les details d'une commande 
    static async getDetails(commandeId , userId){
        // verifier que la commande appartient à l'utilisateur
        const commande = await this.findById(commandeId, userId);
        if(!commande) return null;
        const query = `
            SELECT dc.* ,
                    p.image AS produit_image,
                    c.nom AS categorie_nom
            FROM details_commandes dc
            LEFT JOIN produits p ON dc.produit_id = p.id
            LEFT JOIN categories c ON p.categorie_id = c.id
            WHERE dc.commande_id = ?
            ORDER BY dc.id ASC
        `;
        const [items] = await db.execute(query , [commandeId]);
        return{
            commande,
            items
        };
    }
    // 
    //                 
    // chercher toutes les commande d'un utilisateur
    static async findByUser(userId , limit = 50 , offset = 0){
        // Valider que limit et offset sont des entiers
        const safeLimit = Math.max(1, Math.min(parseInt(limit) || 50, 1000)); // max 1000
        const safeOffset = Math.max(0, parseInt(offset) || 0);

        const query = `
            SELECT c.id ,
                    c.numero_commande,
                    c.type_commande,
                    c.status,
                    c.total_prix,
                    c.date_commande,
                    COUNT(dc.id) AS nombre_items
            FROM commandes c
            LEFT JOIN details_commandes dc ON c.id = dc.commande_id
            WHERE c.user_id = ?
            GROUP BY c.id, c.numero_commande, c.type_commande, c.status, c.total_prix, c.date_commande
            ORDER BY c.date_commande DESC
            LIMIT ${safeOffset}, ${safeLimit}
        `;
            const [rows] = await db.execute(query , [userId]);
            return rows;
    }

    // annuler une commande par client 
    static async cancel(commandeId,userId,annulerPar='client'){
        const query = `
            UPDATE commandes
            SET
                status = 'annulee',
                est_annulee = 1,
                annulee_par = ?,
                annulee_par_user_id = ?,
                date_annulation = NOW()
            WHERE id = ? AND user_id = ? AND status = 'en_attente'
        `;
        const [result] = await db.execute(query , [annulerPar, userId, commandeId, userId]);                                                                                             
        return result.affectedRows > 0 ; // renvoie vrais ou faux
    }


    // mettre à jour le statut d'une commande
    static async updateStatus(commandeId , newStatus){
        const query = `
            UPDATE commandes
            SET 
                status = ? , updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `;
        const [result] = await db.execute(query , [newStatus , commandeId]);
        return result.affectedRows > 0;
    }

    // statistiques des commandes d'un utilisateur
    static async getUserStats(userId){
        const query = `
            SELECT
                COUNT(*) as total_commandes,
                SUM(CASE WHEN status = 'en_attente' THEN 1 ELSE 0 END ) AS en_attente,
                SUM(CASE WHEN status = 'payee' THEN 1 ELSE 0 END ) AS payee,
                SUM(CASE WHEN status = 'en_livraison' THEN 1 ELSE 0 END ) AS en_livraison,
                SUM(CASE WHEN status = 'annulee' THEN 1 ELSE 0 END ) AS annulee,
                SUM(total_prix) AS montant_total
            FROM commandes
            WHERE user_id = ?

        `;
        const [rows] = await db.execute(query , [userId]);
        return rows[0];
    }

}


module.exports = Commande;
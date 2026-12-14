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

    // passer une commande en 'payee' UNIQUEMENT si elle est encore en attente
    // ET si son total est toujours égal au montant payé
    // (empeche annulee -> payee ou acceptee -> payee )
    static async marquerPayee(commandeId,montantPaye){
        const query = `
            UPDATE commandes
            SET status = 'payee' , updated_at = CURRENT_TIMESTAMP
            WHERE id = ? AND status = 'en_attente'
                AND total_prix = CAST(? AS DECIMAL(10,2))
        `;
        const [result] = await db.execute(query , [commandeId,montantPaye]);
        return result.affectedRows > 0;
    }

    // statistiques des commandes d'un utilisateur
    static async getUserStats(userId){
        const query = `
            SELECT
                COUNT(*) as total_commandes,
                SUM(CASE WHEN status = 'en_attente' THEN 1 ELSE 0 END ) AS en_attente,
                SUM(CASE WHEN status = 'payee' THEN 1 ELSE 0 END ) AS payee,
                SUM(CASE WHEN status = 'acceptee' THEN 1 ELSE 0 END ) AS acceptee,
                SUM(CASE WHEN status = 'en_livraison' THEN 1 ELSE 0 END ) AS en_livraison,
                SUM(CASE WHEN status = 'annulee' THEN 1 ELSE 0 END ) AS annulee,
                SUM(total_prix) AS montant_total
            FROM commandes
            WHERE user_id = ?

        `;
        const [rows] = await db.execute(query , [userId]);
        return rows[0];
    }

    // --------------------  MéTHODE ADMIN --------------------

    //  ADMIN - trouver toutes les commandes avec détails 
    static async findAll(limit = 50 , offset = 0,filters ={}){
        const safeLimit = Math.max(1, Math.min(parseInt(limit) || 50, 1000)); // max 1000
        const safeOffset = Math.max(0, parseInt(offset) || 0);

        let whereConditions = [];
        let queryParams = [];

        // filtre par status
        if(filters.status){
            whereConditions.push('c.status =?');
            queryParams.push(filters.status);
        }

        // filtre par date is fournie - commande apres une certaine date 
        if(filters.dateFrom){
            whereConditions.push('c.date_commande >= ?');
            queryParams.push(filters.dateFrom);
        }

        //filtre par dante to - commande avant une certaine date
        if(filters.dateTo){
            whereConditions.push('c.date_commande <= ?');
            queryParams.push(filters.dateTo);
        }

        // construre la clause WHERE
        //  si whereConditions n'est pas vide fait where plus c.status  AND ... AND ...
        //  sinon chaine vide 
        const whereClause = whereConditions.length > 0 
                            ? 'WHERE ' + whereConditions.join(' AND ') : '' ;
        

        const query = `
                    SELECT c.id,
                            c.numero_commande,
                            c.user_id,
                            u.nom AS user_name,
                            u.prenom AS user_prenom,
                            u.email AS user_mail,
                            u.telephone AS user_telephone,
                            c.type_commande,
                            c.status,
                            c.total_prix,
                            c.frais_livraison,
                            c.adresse_livraison,
                            c.date_commande,
                        COUNT(dc.id) AS nombre_items
                    FROM commandes c 
                        JOIN users u ON c.user_id = u.id
                        LEFT JOIN details_commandes dc ON c.id = dc.commande_id
                        ${whereClause} 
                    GROUP BY c.id, c.numero_commande, c.user_id, u.nom, u.prenom, u.email, u.telephone,
                        c.type_commande, c.status, c.total_prix, c.frais_livraison, 
                        c.adresse_livraison, c.date_commande
                    ORDER BY c.date_commande DESC
                    LIMIT ${safeOffset},${safeLimit}
        `;
        const [rows] = await db.execute(query,queryParams);
        return rows;
    }

    // Amin - compter le total des commandes pour la pagination
    static async countAll(filters = {}){
        let whereConditions = [];
        let queryParams = [];

        // filtre par status
        if(filters.status){
            whereConditions.push('c.status =?');
            queryParams.push(filters.status);
        }

        // filtre par date is fournie - commande apres une certaine date 
        if(filters.dateFrom){
            whereConditions.push('c.date_commande >= ?');
            queryParams.push(filters.dateFrom);
        }

        //filtre par dante to - commande avant une certaine date
        if(filters.dateTo){
            whereConditions.push('c.date_commande <= ?');
            queryParams.push(filters.dateTo);
        }

        // construre la clause WHERE
        //  si whereConditions n'est pas vide fait where plus c.status  AND ... AND ...
        //  sinon chaine vide 
        const whereClause = whereConditions.length > 0 
                            ? 'WHERE ' + whereConditions.join(' AND ') : '' ;

        const query = `
                        SELECT COUNT(*) AS total
                        FROM commandes c
                        ${whereClause}
                    `;
        const [rows] = await db.execute(query,queryParams);
        return rows[0].total;
    }

    // Admin - obtenir les details d'une commande -> sans verifier le user_id
    static async getDetailsAdmin(commandeId){
        // query pour les ifos de la commande + infos utilisateur
        const query = `
                    SELECT c.*,
                            u.nom AS user_nom,
                            u.prenom AS user_prenom,
                            u.email AS user_email,
                            u.telephone AS user_telephone
                    FROM commandes c
                        JOIN users u ON c.user_id = u.id
                    where c.id = ?
                    `;
        const [rows] = await db.execute(query,[commandeId]);
        const commande = rows[0];
        if(!commande) return null;

        // query pour les details de la commande
        const itemsQuery = `
                            SELECT dc.* ,
                                    p.image AS produit_image,
                                    c.nom AS categorie_nom
                            FROM details_commandes dc
                                    LEFT JOIN produits p ON dc.produit_id = p.id
                                    LEFT JOIN categories c ON p.categorie_id = c.id
                            WHERE dc.commande_id = ?
                            ORDER BY dc.id ASC
                            `;        
        const [items] = await db.execute(itemsQuery , [commandeId]);
        return{
            commande,
            items
        };
    }

    // Admin - mettre à jour une commande - adresse  , telephone , notes
    static async updateCommande(commandeId , updateData){
        const {adresse_livraison , instructions_speciales} = updateData;

        const query= `
            UPDATE commandes 
            SET adresse_livraison = COALESCE(?,adresse_livraison),
                instructions_speciales = COALESCE(?,instructions_speciales),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `;
        const [result] = await db.execute(query ,[
            adresse_livraison ,instructions_speciales ,commandeId
        ]);
        return result.affectedRows > 0;
    }

    // Admin - Accepter une commande (payee -> accepter)
    // PS :  pour le moment on ne gere pas adminId donc y a pas de trce d'admin
    static async accepterCommande(commandeId , adminId){
        const query = `
                UPDATE commandes
                SET status = 'acceptee',
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = ? AND status = 'payee' AND est_annulee = 0
        `;
        const [result] = await db.execute(query , [commandeId]);
        if(result.affectedRows == 0){
            throw new Error('Impossible d\'accepter la commande , verifiez le statut .');
        }
        return true;
    }

    // Admin - Mettre à jour en livraison (acceptee -> en_livraison)
    static async markAsInDelivery(commandeId , adminId){
        const query = `
                UPDATE commandes
                SET status = 'en_livraison',
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = ? AND status = 'acceptee' AND est_annulee = 0
        `;
        const [result] = await db.execute(query , [commandeId]);
        if(result.affectedRows == 0){
            throw new Error('Impossible de mettre en livraison , La commande doit être acceptée.');
        }
        return true;
    }


    // Admin - Annuler une commande
    static async cancelByAdmin(commandeId , adminId , raison= null){
        const query = `
            UPDATE commandes
            SET status = 'annulee',
                annulee_par = 'admin',
                annulee_par_user_id = ?,
                date_annulation = CURRENT_TIMESTAMP,
                instructions_speciales = CONCAT(
                                                COALESCE(instructions_speciales , ''),
                                                '\n[Annulation admin ]: ',
                                                COALESCE(?, 'Aucune raison fournie')
                                                )
            WHERE id = ? AND est_annulee = 0
            `;
        
        const [result] = await db.execute(query , [adminId , raison , commandeId]);
        if(result.affectedRows == 0){
            throw new Error('Impossible d\'annuler la commande , elle est peut-être déjà annulée.');
        }
        return true;
    }

    // Admin - statistique globles
    static async getGlobalStats(){
        const query = `
            SELECT 
                COUNT(*) as total_commandes,
                SUM(CASE WHEN status = 'en_attente' THEN 1 ELSE 0 END) as en_attente,
                SUM(CASE WHEN status = 'payee' THEN 1 ELSE 0 END) as payee,
                SUM(CASE WHEN status = 'acceptee' THEN 1 ELSE 0 END) as acceptee,
                SUM(CASE WHEN status = 'en_livraison' THEN 1 ELSE 0 END) as en_livraison,
                SUM(CASE WHEN status = 'annulee' THEN 1 ELSE 0 END) as annulee,
                SUM(total_prix) as revenu_total,
                AVG(total_prix) as panier_moyen
            FROM commandes
            WHERE DATE(date_commande) <= CURDATE()
        `;
        
        const [rows] = await db.execute(query);
        return rows[0];
    }

    // chercher le user_id d'une commande (pour usage interne/webhook)
    static async getUserIdByCommandeId(commandeId) {
        const query = `SELECT user_id FROM commandes WHERE id = ?`;
        const [rows] = await db.execute(query, [commandeId]);
        return rows[0]?.user_id || null;
    }

    // chercher une commande en_attente d'un utilisateur
    static async findPendingByUser(userId) {
        const query = `
            SELECT id, numero_commande
            FROM commandes
            WHERE user_id = ? AND status = 'en_attente' AND est_annulee = 0
            ORDER BY date_commande DESC
            LIMIT 1
        `;
        const [rows] = await db.execute(query, [userId]);
        return rows[0] || null;
    }

    // mettre à jour une commande en_attente avec les nouvelles données du panier
    static async updateFromPanier(commandeId, commandeData) {
        const {
            adresse_livraison, sous_total, frais_livraison,
            montants_reduction, total_prix, type_commande,
            instructions_speciales, items
        } = commandeData;

        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // mettre à jour la commande SEULEMENT si elle est encore en attente
            const [result] = await connection.execute(
                `UPDATE commandes SET
                    adresse_livraison = ?,
                    sous_total = ?,
                    frais_livraison = ?,
                    montants_reduction = ?,
                    total_prix = ?,
                    type_commande = ?,
                    instructions_speciales = ?,
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = ? AND status = 'en_attente'`,
                [
                    adresse_livraison || null,
                    sous_total, frais_livraison, montants_reduction,
                    total_prix, type_commande,
                    instructions_speciales || null,
                    commandeId
                ]
            );

            // payée ou annulée entre-temps -> on ne touche à rien
            if (result.affectedRows === 0) {
                await connection.rollback();
                return false;
            }

            // supprimer les anciens details
            await connection.execute(
                `DELETE FROM details_commandes WHERE commande_id = ?`,
                [commandeId]
            );

            // inserer les nouveaux details
            for (const item of items) {
                await connection.execute(
                    `INSERT INTO details_commandes (
                        commande_id, produit_id, nom_produit, quantite, prix_unitaire, sous_total
                    ) VALUES (?, ?, ?, ?, ?, ?)`,
                    [
                        commandeId,
                        item.produit_id,
                        item.nom_produit,
                        item.quantite,
                        item.prix_unitaire,
                        item.sous_total
                    ]
                );
            }

            await connection.commit();
            return true;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }


}


module.exports = Commande;
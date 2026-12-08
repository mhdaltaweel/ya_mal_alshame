const db = require('../config/database');

class Paiement {

    // creer un nouveau paiement
    static async create(paiementData){
        const { commande_id, 
            montant, 
            methode_paiement, 
            statut, 
            transaction_id, 
            reference_externe
        } = paiementData;

        const query = `
        INSERT INTO paiements (
        commande_id, 
        montant, 
        methode_paiement, 
        statut, 
        transaction_id, 
        reference_externe
        )
        VALUES (?, ?, ?, ?, ?, ?)`;

        const [result] = await db.execute(query, [
            commande_id,
            montant,
            methode_paiement,
            statut,
            transaction_id || null,
            reference_externe || null
        ]);

        return result.insertId;
    }

    // mettre à jour le statut d'un paiement
    static async updateStatus(paiementId , statut , additionalData={}){
        // Exemple  updates = ['statut = ?']
        const updates = ['statut = ?'];
        
        // Exemple  : values = ['reussi']
        const values = [statut];

        //  Vérifier si transaction_id est fourni 
        if (additionalData.transaction_id) {
            // Si oui, ajouter cette colonne à la liste des updates
            updates.push('transaction_id = ?');
            // Et ajouter sa valeur à la liste des values
            values.push(additionalData.transaction_id);
            //   updates = ['statut = ?', 'transaction_id = ?']
            //   values = ['reussi', 'chg_xxx']
        }

        if(additionalData.reference_externe){
            updates.push('reference_externe =?');
            values.push(additionalData.reference_externe);
        }

        if(additionalData.message_erreur){
            updates.push('message_erreur = ?');
            values.push(additionalData.message_erreur);
        }

        values.push(paiementId);

        const query = `
            UPDATE paiements
            SET ${updates.join(' , ')} , updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `;

        const [result] = await db.execute(query,values);

        return result.affectedRows > 0 ;
    }


    // chercher un paiement par ID de commande
    static async findByCommandeId(commandeId){
        const query = `
            SELECT * 
            FROM paiements 
            WHERE commande_id = ? 
            ORDER BY created_at DESC
            LIMIT 1
        `;
        const [rows] = await db.execute(query,[commandeId]);
        return rows[0];
    }

     // chercher un paiement par transaction_id
    static async findByTransactionId(transactionId) {
        const query = 'SELECT * FROM paiements WHERE transaction_id = ?';
        const [rows] = await db.execute(query, [transactionId]);
        return rows[0];
    }

    // chercher un paiement par ID
    static async findById(paiementId) {
        const query = 'SELECT * FROM paiements WHERE id = ?';
        const [rows] = await db.execute(query, [paiementId]);
        return rows[0];
    }

    // verifier si une commande a déja payée
    static async isCommandePaid(commandeId){
        const query = `
            SELECT COUNT(*) as count
            FROM paiements
            WHERE commande_id = ? AND statut = 'reussi'
        `;
        const [rows] = await db.execute(query,[commandeId]);
        return rows[0].count > 0;
    }

    // creer un remboursement
    static async createRefund(refundData){
        // à FAIRE
    }

    // chercher tous les paiment d'un utilisateur
    static async findByUserId(userId){
        const query = `
            SELECT p.* , c.numero_commande , c.total_prix AS commande_total
            FROM paiements p
            INNER JOIN commandes c ON p.commande_id = c.id
            WHERE c.user_id = ?
            ORDER BY p.created_at DESC
        `;
        const [rows] = await db.execute(query , [userId]);
        return rows;
    }

    // change le statut SEULMENT si le paiement est encore en_attente
    // éviter de traiter 2 fois le meme paiement (verifier + webhook en meme temps)
    static async changerStatutSiEnAttente(paiementId , statut , reference_externe = null){
        const query = `
            UPDATE paiements
            SET statut = ?,
                reference_externe = COALESCE(? , reference_externe) ,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ? AND statut = 'en_attente'
        `;
        const [result] = await db.execute(query , [statut , reference_externe , paiementId]);
        return result.affectedRows > 0;
    }

    // annuler les paiements en attente d'une commande (ancien lien tep devient invalide)
    static async annulerPaiementsEnAttente(commandeId){
        const query = `
            UPDATE paiements
            SET statut = 'annule', updated_at = CURRENT_TIMESTAMP
            WHERE commande_id = ? AND statut = 'en_attente'
        `;
        const [result] = await db.execute(query , [commandeId]);
        return result.affectedRows;
    }



}

module.exports = Paiement;
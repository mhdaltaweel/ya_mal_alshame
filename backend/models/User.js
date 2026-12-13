const db = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
    // Crée un nouvel utilisateur
    static async create(userDate){
        const { nom , prenom , email , telephone, password } = userDate;

        // Hacher le mot de passe avant de le stocker
        const hashedPassword = await bcrypt.hash(password,10);

        const query = `
        INSERT INTO users (nom , prenom , email , telephone, password ,role_id) 
        values (?,?,?,?,?,1)`;

        const [result] = await db.execute(query , [
            nom , 
            prenom , 
            email , 
            telephone, 
            hashedPassword
        ]);
        return result.insertId

    }

    // Trouve un utilisateur par son email
    static async findByEmail(email){
        const query = `SELECT * from users where email = ?`;
        const [rows] = await db.execute(query,[email]);
        return rows[0];
    }

    // Trouve un utilisateur par son ID (SANS password - sécurisé)
    static async findById(id){
        const query = `SELECT id, nom, prenom, email, telephone, role_id from users where id = ?`;
        const [rows] = await db.execute(query,[id]);
        return rows[0];
    }

    // infos relues à chaque requete par le middleware auth
    static async findAuthById(id){
        const query = `SELECT id, role_id, token_version from users where id = ?`;
        const [rows] = await db.execute(query,[id]);
        return rows[0];
    }

    // Vérifie si le mot de passe est correct
    static async comparePassword(plainPassword, hashedPassword){
        return await bcrypt.compare(plainPassword, hashedPassword);
    }

    //verifier si l'email existe déja
    static async emailExists(email){
        const query = `select count(*) as count from users where email = ?`;
        const [rows] = await db.execute(query,[email]);
        return rows[0].count > 0;
    }

    // ----------------------- password oublié ---------------------------------------------------------------

    // mettre à joiur le token de réinitialisation du mot de passe
    static async updatePasswordResetToken(email,token,expiresAt){
        const query = `
            UPDATE users 
            SET reset_password_token = ? , reset_password_expires = ?
            WHERE email = ?
        `;
        const [result] = await db.execute(query,[token,expiresAt,email]);
        return result.affectedRows > 0;
    }

    // trouver un utilisateur par le token 
    static async findByResetToken(token){
        const query = `
            SELECT id , nom , prenom , email , telephone , role_id
            FROM users
            WHERE reset_password_token = ? 
                        AND reset_password_expires > NOW()   
        `;
        const [rows] = await db.execute(query,[token]);
        return rows[0];
    }

    // mettre à jour le mot de passe et supprimer le token 
    static async updatePassword(userId , newPassword){

        // Hacher le mot de passe avant de le stocker
        const hashedPassword = await bcrypt.hash(newPassword,10);
        const query = `
            UPDATE users
            SET password = ? , reset_password_token = NULL , reset_password_expires = NULL,
            token_version = token_version + 1
            WHERE id = ?
        `;
        const [result] = await db.execute(query , [ hashedPassword , userId ]);
        return result.affectedRows > 0;

    }

    // ------------------ Admin : Gestion clients ----------------
    
    // SuperAmin - lister tous les clients avec stats
    static async getAllClients(limit = 50 , offset = 0 , searchterm = ''){
        const safeLimit = Math.max(1, Math.min(parseInt(limit) || 50, 1000));
        const safeOffset = Math.max(0, parseInt(offset) || 0);

        let whereClause = 'WHERE u.role_id = 1';
        const params = [];

        if(searchterm){
            whereClause += ` AND (u.nom LIKE ? OR u.prenom LIKE ? OR u.email LIKE ? OR u.telephone LIKE ?)`;
            const term = `%${searchterm}%`;
            params.push(term,term,term,term);
        }

        const query = `
                SELECT u.id , u.nom , u.prenom ,u.email , u.telephone,
                        COUNT(c.id) AS nb_commandes,
                        COALESCE( SUM( CASE WHEN c.status != 'annulee' THEN c.total_prix ELSE 0 END) , 0)  AS total_depense,
                        MAX(c.date_commande) AS derniere_commande
                FROM users u LEFT JOIN commandes c ON u.id = c.user_id
                ${whereClause}
                GROUP BY u.id
                ORDER BY total_depense DESC
                LIMIT ${safeOffset}, ${safeLimit}
        `;
        const [rows] = await db.execute(query , params);
        return rows;
    }

    // SuperAdmin - compter les clients (pour pagination)
    static async countClients(searchterm = '') {
        let whereClause = 'WHERE u.role_id = 1';
        const params = [];

        if(searchterm) {
            whereClause += ` AND (u.nom LIKE ? OR u.prenom LIKE ? OR u.email LIKE ? OR u.telephone LIKE ?)`;
            const term = `%${searchterm}%`;
            params.push(term, term, term, term);
        }

        const query = `
                SELECT COUNT(*) AS total
                FROM users u ${whereClause}
        `;
        const [rows] = await db.execute(query, params);
        return rows[0].total;
    }

    // superAdmin - details d'un client avec stats
    static async getClientDetails(clientId){
        const query = `
            SELECT u.id , u.nom , u.prenom , u.email , u.telephone,
                    COUNT(c.id) AS nb_commandes,
                    COALESCE( SUM( CASE WHEN c.status != 'annulee' THEN c.total_prix ELSE 0 END) ) AS total_depense,
                    COALESCE( AVG( CASE WHEN c.status != 'annulee' THEN c.total_prix ELSE NULL END ) ) AS panier_moyen,
                    MIN(c.date_commande) AS premiere_commande,
                    MAX(c.date_commande) AS derniere_commande,
                    SUM( CASE WHEN c.status = 'annulee' THEN 1 ELSE 0 END ) AS commandes_annulees
            FROM users u LEFT JOIN commandes c ON u.id = c.user_id
            WHERE u.id = ? AND u.role_id = 1
            GROUP BY u.id
        `;
        const [rows] = await db.execute(query , [clientId]);
        return rows[0];
    }

    // SuperAdmin - historique commandes d'un client
    static async getClientCommandes(clientId , limit = 50 , offset = 0){
        const safeLimit = Math.max(1, Math.min(parseInt(limit) || 50, 1000));
        const safeOffset = Math.max(0, parseInt(offset) || 0);

        const query = `
                SELECT c.id , c.numero_commande , c.date_commande , c.total_prix ,
                        c.status , c.type_commande, c.adresse_livraison , c.est_annulee
                FROM commandes c
                WHERE c.user_id = ?
                ORDER BY c.date_commande DESC
                LIMIT ${safeOffset}, ${safeLimit}
        `;
        const [rows] = await db.execute(query , [clientId]);
        return rows;
    }

    // SuperAdmin - produits achetés par un client (avec quantités totales)
    static async getClientProduitsAchetes(clientId){
        const query = `
            SELECT dc.nom_produit,
                    SUM(dc.quantite) as quantite_totale,
                    SUM(dc.sous_total) as total_depense,
                    COUNT(DISTINCT dc.commande_id) as nb_commandes,
                    MAX(c.date_commande) as dernier_achat
            FROM details_commandes dc
                    JOIN commandes c ON dc.commande_id = c.id
            WHERE c.user_id = ? AND c.status != 'annulee'
            GROUP BY dc.nom_produit
            ORDER BY quantite_totale DESC
        `;
        const [rows] = await db.execute(query, [clientId]);
        return rows;
    }

}
module.exports = User;
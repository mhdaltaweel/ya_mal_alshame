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
            SET password = ? , reset_password_token = NULL , reset_password_expires = NULL
            WHERE id = ?
        `;
        const [result] = await db.execute(query , [ hashedPassword , userId ]);
        return result.affectedRows > 0;

    }
}
module.exports = User;
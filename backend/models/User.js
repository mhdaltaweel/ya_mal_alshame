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
}
module.exports = User;
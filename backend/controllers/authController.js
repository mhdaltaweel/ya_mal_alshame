const User = require('../models/User');
const jwt = require('jsonwebtoken');
const {validationResult} = require('express-validator');

// genérer un token JWT
const generateToken = (userId) => {
    return jwt.sign(
        { id: userId},
        process.env.JWT_SECRET,
        { expiresIn: '7d' } 
    );
};
// Inscription d'un nouvel utilisateur

exports.register = async (req , res) =>{
    try {
        // veridier les erreurs de validation
        const errors = validationResult(req);
        if(!errors.isEmpty()){
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const {nom , prenom , email ,telephone , password} = req.body;
    
        // verifie si le mail deja existe
        const emailExiste = await User.emailExists(email);
        if(emailExiste){
            return res.status(400).json({
                success: false,
                message:'cet mail deja utilise'
            });
        }
        // create un utilisateur
        const userId = await User.create({
            nom,prenom,email,telephone,password
        });
        // genre token 
        const token = generateToken(userId);

        const user = await User.findById(userId);

        res.status(201).json({
            success: true,
            message: 'utilisateur cree avec succes',
            token,
            user
        });


    } catch (error) {
        console.error('Erreur lors de l\'inscription :', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};

// connexion
exports.login = async (req, res) =>{
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const {email, password} = req.body;

        const user = await User.findByEmail(email);
        if(!user){
            return res.status(400).json({
                success: false,
                message: 'Email ou mot de passe incorrect'
            });
        }

        // verifie le mot de passe 
        const isPasswordValid = await User.comparePassword(password, user.password);
        if(!isPasswordValid){
            return res.status(401).json({
                success:false,
                message :'mail ou mot de passe incorrect'
            });
        }

        const token = generateToken(user.id);

        // delete mot de passe avant la reponse securité
        delete user.password;

        res.status(200).json({
            success: true,
            message: 'connexion reussie',
            token,
            user
        });
    } catch (error) {
        console.error('Erreur lors de la connexion :', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur de la connexion'
        });
    }
};

// chercher l'utilisateur connecté 

exports.getMe = async(req,res) =>{
    try {
        const user = await User.findById(req.userId);

        if(!user){
            return res.status(404).json({
                success: false,
                message:'uilisateur non trouvé'
            });
        }
        res.status(200).json({
            success : true,
            user
        });

    } catch (error) {
        console.error('Erreur lors de la récupératioin de l\'utilisateur :', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur '
        });
    }
};

// logOut 
exports.logout = async (req, res) => {
    try {
        // Avec JWT, le logout est principalement géré côté client (font ent)
        // Cette route permet de logger l'événement et de confirmer la déconnexion
        res.status(200).json({
            success: true,
            message: 'Déconnexion réussie'
        });
    } catch (error) {
        console.error('Erreur lors de la déconnexion :', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};

//mot de passe oblie - update profile - get profile
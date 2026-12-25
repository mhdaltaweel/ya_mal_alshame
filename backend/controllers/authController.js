const User = require('../models/User');
const jwt = require('jsonwebtoken');
const {validationResult} = require('express-validator');
const resetPasswordEmail = require('../templates/resetPasswordEmail');
const crypto = require('crypto');
const nodemailer = require('nodemailer');



// genérer un token JWT
const generateToken = (userId, tokenVersion) => {
    return jwt.sign(
        { 
            id: userId,
            token_version: tokenVersion
        },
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
        const token = generateToken(userId,0); // nouveau compte : version 0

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

        const token = generateToken(user.id , user.token_version);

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

//mot de passe oblie  Génère token + envoie email
// Configuration du transporter Mailtrap
const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_HOST,
    port: process.env.MAILTRAP_PORT,
    auth: {
        user: process.env.MAILTRAP_USER,
        pass: process.env.MAILTRAP_PASSWORD
    }
});


exports.forgotPassword = async (req , res) =>{
    try {

        const errors = validationResult(req);
        if(!errors.isEmpty()){
            return res.status(400).json({
                success : false,
                message : errors.array()[0].msg
            });
        }
        
        const{email} = req.body;
        // verifier si l'utilsateur par email existe
        const user = await User.findByEmail(email);
        if(!user){
            return res.status(200).json({
                success: true,
                message : 'si cet mail exsite , un lien de réinitialisation a été envoyé'
            });
        }

        // generer un token aléatoire
        const resetToken = crypto.randomBytes(32).toString('hex');

        //claculer l'expiration du token 30 minutes
        const expiresAt0 = Date.now()+( parseInt(process.env.RESET_PASSWORD_TOKEN_EXPIRY) * 60 * 1000 );
        const expiresAt = new Date(expiresAt0);
        
        // sauvegarder le token dans la base de donnée
        await User.updatePasswordResetToken(email, resetToken , expiresAt );

        // creer le lien de réinitialisation
        const resetLink = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;

        // préparer le mail
        const emailHtml = resetPasswordEmail( user.prenom , resetLink  )

        // envoye le mail avec le lien de réinitialisation
        const mailOption = {
            to : user.email,
            from : `"${process.env.MAILTRAP_FROM_NAME}" <${process.env.MAILTRAP_FROM_EMAIL}>`,
            subject :'Yamal AlShame réinitialiser votre mot de passe' ,
            html : emailHtml
        };

        //envoyer le mail
        await transporter.sendMail(mailOption);

        res.status(200).json({
            success : true,
            message : 'un line de réinitialsation a été envoyé à votre mail'
        });


    } catch (error) {
        console.error('Erreur loes de la demande de réinitialisation : ' , error);
        res.status(500).json({
            success : false,
            message :'Erreur serveur'
        });
        
    }
};


// Valide token + met à jour mot de passe
exports.resetPassword = async (req, res) =>{
    

    try {
        const errors = validationResult(req);
        if(!errors.isEmpty()){
            return res.status(400).json({
                success : false,
                message : errors.array()[0].msg
            });
        }
        const {token , newPassword} = req.body;

        const user = await User.findByResetToken(token);

        if(!user){
            return res.status(400).json({
                success : false,
                message : 'Token invalide ou expiré'
            });
        }
        // mettre à jour le mot de passe et supprimer le token
        await User.updatePassword(user.id , newPassword);

        res.status(200).json({
            success : true,
            message : 'mot de passe réinitialiser avec succès'
        });

    } catch (error) {
        console.error('erreurs lors de la réinitialisation du mot de passe :', error);
        res.status(500).json({
            success :false,
            message : 'erreurs serveur'
        });
        
    }
};

// - update profile - get profile
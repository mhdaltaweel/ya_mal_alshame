const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware =  async (req,res,next) =>{
    let decoded;

    // first try pour verifier le token
    // verifier le token
    try {
        // chercher le token depuis le header
        const authHeader = req.headers.authorization;

        if(!authHeader || !authHeader.startsWith('Bearer ')){
            return res.status(401).json({
                success : false,
                message : 'acces non autorise , non token trouvé'

            });
        }
        // extraction le token
        const token = authHeader.split(' ')[1];

        // verifier le token 
        decoded = jwt.verify(token, process.env.JWT_SECRET);

    } catch (error) {
        return res.status(401).json({
            success : false,
            message : error.name === 'TokenExpiredError'
                ? 'token expire , reconnecter'
                : 'token invalide'
        });
    }

    // seoncde try pour relire l'utilsateur
    // relire l'utilisateur dans la base
    try {
        const user = await User.findAuthById(decoded.id);

        // compte supprimé ou mot de passe changé
        if(!user || user.token_version !== decoded.token_version){
            return res.status(401).json({
                success : false,
                message : 'session expirée , reconnectez-vous'
            });
        }
        req.userId = user.id;
        req.userRole = user.role_id;
        req.tokenVersion = user.token_version;

    }catch (error) {
        console.error('Erreur authMiddleware :', error);
        return res.status(500).json({
            success : false,
            message : 'Erreur serveur'
        });
    }
    next();
}
module.exports = authMiddleware;
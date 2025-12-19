const jwt = require('jsonwebtoken');

const authMiddleware = (req,res,next) =>{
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
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // ajouter l'id de utilisateur à la requet
        req.userId = decoded.id;
        req.userRole = decoded.role_id;

        next();
    } catch (error) {
        
        if(error.name === 'TokenExpiredError'){
            return res.status(401).json({
                success : false,
                message :'token expire , reconnecter'
            });
        }

        return res.status(401).json({
            success : false,
            message : 'token invalide'
        });

    }
}
module.exports = authMiddleware;
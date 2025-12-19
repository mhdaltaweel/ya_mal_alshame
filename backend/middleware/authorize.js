const authorize = (...allowedRoles) =>{
    return (req,res,next) =>{
        // verifier que l'utilisateur est authentifié
        if(!req.userId || !req.userRole){
            return res.status(401).json({
                success : false , 
                message :'acces non autorise'
            });
        }

        // verfifier si le role de l'utilisateur est autorisé 
        if(!allowedRoles.includes(req.userRole)){
            return res.status(403).json({
                success : false,
                message :'Access refusé - permission insuffisantes'
            });
        }
        next();
    };
};

module.exports = authorize;
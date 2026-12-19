const rateLimit = require('express-rate-limit');

// reponse au meme format que le reste de L'API 
const repose429 = (message) => ({
    success : false,
    message
});

// option communes : en tetes RateLimit standards, pas les anciens X-RateLimit
const base = {
    standardHeaders : true,
    legacyHeaders : false
};

// connexion : 10 ECHECS max par IP en 15 min (les connexions reussies ne comptent pas)
exports.loginLimiter = rateLimit({
    ...base,
    windowMs : 15 * 60 * 1000, // 15 minutes
    max : 10,
    skipSuccessfulRequests : true, // ne compte pas les connexions reussies
    message : repose429('Trop de tentatives de connexion, réessayez dans 15 minutes.')
});

// inscription : 5 comptes max par IP par heure 
exports.registerLimiter = rateLimit({
    ...base,
    windowMs : 60 *60 * 1000,
    max : 5 ,
    message : repose429('Trop d\'inscriptions depuis cette adresse IP , ressayez plus tard.')
});

// mot de passe oublié : 10 demandes max par IP par heure 
exports.forgotPasswordIpLimiter = rateLimit({
    ...base,
    windowMs : 60 * 60 * 1000,
    max : 10,
    message : repose429('Trop de demandes de réinitialisation de mot de passe depuis cette adresse IP, ressayez plus tard.')
});

// mot de passe oublié : 3 demandes max par email par heure
// ( protege meme si l'IP a change )
exports.forgotPasswordEmailLimiter = rateLimit({
    ...base,
    windowMs : 60 * 60 * 1000,
    max : 3,                      // ? évite un crash si req.body est undefined
    keyGenerator : (req) => String(req.body?.email|| '').trim().toLowerCase(), // limiter par email
    message : repose429('Trop de demandes pour cette adresse mail , réssayez plus tard')
});

// reinitialisation : 10 essais par IP en 15 min
exports.resetPasswordLimiter = rateLimit({
    ...base,
    windowMs : 15 * 60 * 1000, // 15 minutes
    max : 10,
    message : repose429('Trop de tentatives de réinitialisation de mot de passe, réessayez dans 15 minutes.')
});

// creation de commande : 5 par utilisateur en 10 min
// (doit etre palacé APRES l'authMiddleware pour avoir req.userId)
exports.commandeLimiter = rateLimit({
    ...base,
    windowMs : 10 * 60 * 1000, // 10 minutes
    max : 5, // 
    keyGenerator : (req) => String(req.userId), // limiter par userId
    message : repose429('Trop de commandes créées, réessayez dans 10 minutes.')
});

// lancement d'un paiement (création d'un ordre PayPal) : 10 par utilisateur en 10 min
// (doit etre placé APRES l'authMiddleware pour avoir req.userId)
exports.paiementLimiter = rateLimit({
    ...base,
    windowMs : 10 * 60 * 1000, // 10 minutes
    max : 10,
    keyGenerator : (req) => String(req.userId), // limiter par userId
    message : repose429('Trop de tentatives de paiement, réessayez dans 10 minutes.')
});

// filet golobal sur toute l'API : 300 requetes par IP en 15 min
exports.apiLimiter = rateLimit({
    ...base,
    windowMs : 15 * 60 * 1000, // 15 minutes
    max : 300,
    skip : (req) => req.path.startsWith('/paiements/webhook'), // on ne limite pas les webhooks stripe
    message : repose429('Trop de requêtes depuis cette adresse IP, réessayez dans 15 minutes.')
});





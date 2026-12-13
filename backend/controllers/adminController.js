const Commande = require('../models/Commande');
const User = require('../models/User');

// Endpoint de test pour vérifier l'accès admin
exports.testAdminAccess = async (req, res) => {
    try {
        res.status(200).json({
            success: true,
            message: 'Accès admin autorisé',
            user: {
                id: req.userId,
                role_id: req.userRole
            }
        });
    } catch (error) {
        console.error('Erreur test admin:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};

// obtenir les commande avec filtrage par statut et pagination
exports.getAllCommandes = async (req, res) => {
    try {
        const limit  = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;

        // filtres optionnels
        const filters = {};
        if(req.query.status) filters.status = req.query.status;
        if(req.query.dateFrom) filters.dateFrom = req.query.dateFrom;
        if(req.query.dateTo) filters.dateTo = req.query.dateTo;

        const commandes = await Commande.findAll(limit,offset,filters);

        const total = await Commande.countAll(filters);

        res.status(200).json({
            success : true,
            data :{
                commandes,
                pagination : {
                    total,
                    limit,
                    offset,
                    hasMore : offset + limit < total
                }
            }
        })

    } catch (error) {
        console.error('Erreur getAllCommandes : ' , error);
        res.status(500).json({
            success : false,
            message : 'Erreur lors de la récupération des commandes'
        });
    }
};

// obtenir les détails d'une commande (admin)
exports.getCommandeDetails = async (req,res) =>{
    try {
        const { id } =req.params;

        const commandeDetails = await Commande.getDetailsAdmin(id);

        if(!commandeDetails){
            res.status(404).json({
                success : false,
                message : 'Commande non trouvée'
            });
        }
        res.status(200).json({
            success : true,
            data : commandeDetails
        });
    } catch (error) {
        console.error('Erreur getCommandeDetails : ' , error);
        res.status(500).json({
            success : false,
            message : 'Erreur lors de la récupération des détails de la commande'
        });
    }
};

// accepter une commande (payee -> accepter)
exports.accepterCommande = async (req,res) =>{
    try {
        const { id } = req.params;
        const adminId = req.userId;

        await Commande.accepterCommande(id , adminId);

        res.status(200).json({
            success : true,
            message : 'Commande acceptée avec succès'
        });
    } catch (error) {
        console.error('Erreur accepteCommande : ' , error);
        res.status(400).json({
            success : false,
            message : error.message || 'Erreur lors de l\'acceptation de la commande'
        });
    }
};

// annuler une commande 
exports.annulerCommande = async (req,res)=>{
    try {
        const { id } = req.params;      // const id = req.params.id;
        const { raison } = req.body;    // const raison = req.body.raison;
        const adminId = req.userId;     // middleware d'authentification  

        await Commande.cancelByAdmin(id,adminId ,raison);

        res.status(200).json({
            success : true,
            message : 'Commande annulée avec succès'
        });
    } catch (error) {
        console.error('Erreur annulerCommande : ' , error);
        res.status(400).json({
            success : false,
            message : error.message || 'Erreur lors de l\'annulation de la commande'
        });
    }
};

// mettre en livraison une commande
exports.mettreEnLivraison = async (req,res) =>{
    try {
        const { id} = req.params;
        const adminId = req.userId;

        await Commande.markAsInDelivery(id, adminId);

        res.status(200).json({
            success : true,
            message : 'Commande mise en livraison avec succès'
        });
    } catch (error) {
        console.error('Erreur mettreEnLivraison : ' , error);
        res.status(400).json({
            success : false,
            message : error.message || 'Erreur lors de la mise en livraison de la commande'
        });
    }
};

// statistique des commandes
exports.getDashbordStats = async (req,res) =>{
    try {
        const stats = await Commande.getGlobalStats();

        res.status(200).json({
            success : true,
            data : stats
        });
    } catch (error) {
        console.error('Erreur getDashbordStats : ' , error);
        res.status(500).json({
            success : false,
            message : 'Erreur lors de la récupération des statistiques'
        });
    }
};

// SSE service sent event Notifications temps réel 
const sseClients = new Map();

exports.broadcastNewOrder = (payload) => {
    const data = JSON.stringify(payload);
    for (const [key, res] of sseClients.entries()) {
        try {
            res.write(`event: nouvelle_commande\ndata: ${data}\n\n`);
        } catch (err) {
            sseClients.delete(key);
        }
    }
};

exports.sseStream = (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    const clientKey = `${req.userId}_${Date.now()}`;
    sseClients.set(clientKey, res);

    const heartbeat = setInterval(async () => {
        try {
            // toujours admin ? token toujours valable ?
            const user = await User.findAuthById(req.userId);
            if(!user || ![2,3].includes(user.role_id) || user.token_version !== req.tokenVersion){
                clearInterval(heartbeat);
                sseClients.delete(clientKey);
                return res.end();   // on ferme la connexion
            }
            res.write(': heartbeat\n\n');
        } catch (error) {
            console.error('Erreur heartbeat SSE :', error);
        }
    }, 25000);

    req.on('close', () => {
        clearInterval(heartbeat);
        sseClients.delete(clientKey);
    });
};
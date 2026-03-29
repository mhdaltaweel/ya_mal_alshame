const User = require('../models/User');

// SuperAdmin - Lister tous les clients avec stats
exports.getAllClients = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;
        const search = req.query.search || '';

        const clients = await User.getAllClients(limit, offset, search);
        const total = await User.countClients(search);

        res.status(200).json({
            success: true,
            data: {
                clients,
                pagination: {
                    total,
                    limit,
                    offset,
                    hasMore: offset + limit < total
                }
            }
        });
    } catch (error) {
        console.error('Erreur getAllClients:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des clients'
        });
    }
};

// SuperAdmin - Détails d'un client
exports.getClientDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const client = await User.getClientDetails(id);

        if (!client) {
            return res.status(404).json({
                success: false,
                message: 'Client non trouvé'
            });
        }

        // Produits achetés par le client
        const produitsAchetes = await User.getClientProduitsAchetes(id);

        res.status(200).json({
            success: true,
            data: {
                client,
                produits_achetes: produitsAchetes
            }
        });
    } catch (error) {
        console.error('Erreur getClientDetails:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération du client'
        });
    }
};

// SuperAdmin - Historique commandes d'un client
exports.getClientCommandes = async (req, res) => {
    try {
        const { id } = req.params;
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;

        // Vérifier que le client existe
        const client = await User.getClientDetails(id);
        if (!client) {
            return res.status(404).json({
                success: false,
                message: 'Client non trouvé'
            });
        }

        const commandes = await User.getClientCommandes(id, limit, offset);

        res.status(200).json({
            success: true,
            data: {
                client_nom: `${client.prenom} ${client.nom}`,
                commandes
            }
        });
    } catch (error) {
        console.error('Erreur getClientCommandes:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des commandes du client'
        });
    }
};

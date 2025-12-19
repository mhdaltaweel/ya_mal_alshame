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
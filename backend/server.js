require('dotenv').config();
const express = require('express');
// CORS Cross Origin Resource Sharing
const cors = require('cors');
// les route liées a l'auth (login , register , logout , etc)
const authRoutes = require('./routes/authRoutes');
// route categorie
const categorieRoutes = require('./routes/categoryRoutes');
const produitRoutes = require('./routes/produitRoutes');
// route panier
const panierRoutes = require('./routes/panierRoutes');
const app = express();
// commande route
const commandeRoutes = require('./routes/commandeRoutes');
// paiement route
const paiementRoutes = require('./routes/paiementRoutes');
// test admin route
const adminRoutes = require('./routes/adminRoutes');
// limitation du nomvre de requetes 
const { apiLimiter } = require('./middleware/rateLimiter');

// ============================================
// CONFIGURATION DES MIDDLEWARES
// ============================================

app.use(cors({
  // Origin : définit l'URL du client autorisé à faire des requêtes
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  // Credentials : permet l'envoi de cookies et d'en-têtes d'authentification
  credentials: true
}));

// Middleware pour parser le JSON dans le corps des requêtes lire req.body pour les requêtes JSON
app.use(express.json());

// Middleware pour parser les données URL-encodées (formulaires HTML)
app.use(express.urlencoded({ extended: true }));

// filet golbal : limite le nombre de requetes par IP sur tout l'API
app.use('/api',apiLimiter);

// ============================================
// DÉFINITION DES ROUTES
// ============================================

// Toutes les routes définies dans authRoutes seront préfixées par /api/auth
// Exemple : si authRoutes contient /login, l'URL complète sera /api/auth/login
app.use('/api/auth', authRoutes);
// rotute categorie 
app.use('/api/categories',categorieRoutes);
// route produit
app.use('/api/produits',produitRoutes);
//route panier 
app.use('/api/panier',panierRoutes);
//route commande
app.use('/api/commandes',commandeRoutes);
//route paiement
app.use('/api/paiements',paiementRoutes);
// test admin route
app.use('/api/admin', adminRoutes);





// ============================================
// GESTION GLOBALE DES ERREURS
// ============================================

// Middleware de gestion des erreurs (error handler)
// Doit être défini APRÈS toutes les autres routes
app.use((err, req, res, next) => {
  // Log l'erreur dans la console pour le débogage
  console.error(err.stack);

  // Envoie une réponse d'erreur au client
  res.status(err.status || 500).json({
    success: false,
    // Message d'erreur spécifique ou message générique
    message: err.message || 'Erreur interne du serveur'
  });
});


// ============================================
// DÉMARRAGE DU SERVEUR
// ============================================

// Définit le port sur lequel le serveur va écouter
const PORT = process.env.PORT || 5000;

// Lance le serveur et écoute sur le port spécifié
app.listen(PORT, () => {
  // Affiche des messages de confirmation dans la console
  console.log(`Serveur démarré sur le port ${PORT}`);
  console.log(`Environnement: ${process.env.NODE_ENV}`);
});
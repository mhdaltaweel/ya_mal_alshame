const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

const {
  loginLimiter,
  registerLimiter,
  forgotPasswordIpLimiter,
  forgotPasswordEmailLimiter,
  resetPasswordLimiter
} = require('../middleware/rateLimiter');

// Validation pour l'inscription
const registerValidation = [
  body('nom').trim().notEmpty().withMessage('Le nom est requis'),
  body('prenom').trim().notEmpty().withMessage('Le prénom est requis'),
  body('email').isEmail().withMessage('Email invalide'),
  body('telephone').trim().notEmpty().withMessage('Le téléphone est requis'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Le mot de passe doit contenir au moins 8 caractères')
];

// Validation pour la connexion
const loginValidation = [
  body('email').isEmail().withMessage('Email invalide'),
  body('password').notEmpty().withMessage('Le mot de passe est requis')
];

// validation pour mot de passe oublié
const forgotPasswordValidation = [
  body('email', 'Email invalide').isEmail().isAscii()
];

// validation pour réinitialisation de mot de passe
const resetPasswordValidation = [
  body('token').trim().notEmpty().withMessage('Token requis'),
  body('newPassword').isLength({min:8}).withMessage('le mot de passe doit contenir au moins 8 caractères')
];

// Routes publiques
router.post('/register', registerLimiter , registerValidation, authController.register);
router.post('/login',loginLimiter , loginValidation, authController.login);

// Routes protégées (nécessitent authentification)
router.get('/me', authMiddleware, authController.getMe);
router.post('/logout', authMiddleware, authController.logout);

// route mot de passe oublié
router.post('/forgot-password',forgotPasswordIpLimiter, forgotPasswordEmailLimiter, forgotPasswordValidation,authController.forgotPassword);

router.post('/reset-password',resetPasswordLimiter ,resetPasswordValidation,authController.resetPassword);

module.exports = router;
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const adminController = require('../controllers/adminController');

// route de test accessible par admin 2 et superAdmin 3 
router.get('/test', authMiddleware, authorize(2 , 3), adminController.testAdminAccess);
module.exports = router;
import axios from 'axios';

const API_URL = '/api/admin';

// Fonction pour obtenir la configuration avec le token
const getConfig = () => {
    const token = localStorage.getItem('token');
    return {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };
};

// Test de l'accès admin
const testAdminAccess = async () => {
    try {
        const response = await axios.get(`${API_URL}/test`, getConfig());
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'Erreur de connexion' };
    }
};

const adminService = {
    testAdminAccess
};

export default adminService;
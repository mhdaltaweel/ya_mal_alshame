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

const adminService = {

    // Test de l'accès admin
    testAdminAccess : async () => {
        try {
            const response = await axios.get(`${API_URL}/test`, getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Erreur de connexion' };
        }
    },

    // statistique dashboard
    getDashboardStats : async () => {
        try {
            const response = await axios.get(`${API_URL}/dashboard/stats`,getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || {message : 'Erreur de connexion getDashbord'};
        }
    },

    // chercher les commandes avec filtres
    getAllCommandes : async (filters = {}) =>{
        try {
            
            // const status = filters.status;
            const {status , dateFrom, dateTo, limit = 50, offset = 0} = filters;

            const params = new URLSearchParams();
            if(status) params.append('status',status);
            if(dateFrom) params.append('dateFrom',dateFrom);
            if(dateTo) params.append('dateTo',dateTo);
            params.append('limit',limit);
            params.append('offset',offset);

            const response = await axios.get(`${API_URL}/commandes?${params}`,getConfig());
            return response.data;

        } catch (error) {
            throw error.response?.data || {message : 'Erreur de connexion getAllCommandes'};
        }
    },

    // detail d'une commande
    getCommandeDetails : async (id) =>{
        try {
            const response = await axios.get(`${API_URL}/commandes/${id}`,getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || {message : 'Erreur de connexion commande details'} ;
        }
    },

    // accepte une commande
    accepteCommande : async (id) => {
        try {
            // put avec axios 2ém parametre body vide {} sinon bug
            const response = await axios.put(`${API_URL}/commandes/${id}/accpte`,{},getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || {message : 'Erreur de connexion accepte commande'};
        }
    },

    // anuler une commande
    annulerCommande : async (id,raison) => {
        try {
            const response = await axios.put(`${API_URL}/commandes/${id}/annuler`,{raison},getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || {message : 'Erreur de connexion annuler commande'};
        }
    },

    // mettre en livraison
    mettreEnLivraison : async (id) => {
        try {
            const response = await axios.put(`${API_URL}/commandes/${id}/livraison`,{},getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || {message : 'Erreur de connexion en livraison'};
        }
    }
};



export default adminService;

// // Test de l'accès admin
// const testAdminAccess = async () => {
//     try {
//         const response = await axios.get(`${API_URL}/test`, getConfig());
//         return response.data;
//     } catch (error) {
//         throw error.response?.data || { message: 'Erreur de connexion' };
//     }
// };

// const adminService = {
//     testAdminAccess
// };
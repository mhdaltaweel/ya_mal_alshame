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

    // ////////////////////////////////////////////
    //                 COMMANDES
    // ////////////////////////////////////////////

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
    accepterCommande : async (id) => {
        try {
            // put avec axios 2ém parametre body vide {} sinon bug
            const response = await axios.put(`${API_URL}/commandes/${id}/accepter`,{},getConfig());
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
    },
    
    // ////////////////////////////////////////////
    //                 Produits
    // ////////////////////////////////////////////

    // chercher tous les produits
    getAllProduitsAdmin : async () =>{
        try {
            const response = await axios.get(`${API_URL}/produits`,getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || {message : 'Erreur de connexion getAllProduitsAdmin'};
        }
    },

    // détails d'un produit
    getProduitDetailsAdmin : async (id) =>{
        try {
            const response = await axios.get(`${API_URL}/produits/${id}`,getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || {message : 'Erreur de connexion produit details'};
        }
    },

    // liste les catégories pour formulaire
    getCategories : async () => {
        try {
            const response = await axios.get(`${API_URL}/produits/categories`, getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Erreur récupération catégories' };
        }
    },

    // change disponibilité
    changeAvailability : async (id) => {
        try {
            const response = await axios.patch(`${API_URL}/produits/${id}/disponible`,{},getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || {message : 'Erreur de connexion changeAvailability'};
        }
    },

    // creer un produit (SuperAdmin)
    createProduit : async (produitData) => {
        try {
            const response = await axios.post(`${API_URL}/produits`,produitData,getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || {message : 'Erreur de connexion createProduit'};
        }
    },

    // modifier un produit (SuperAdmin)
    updateProduit : async (id , produitData ) => {
        try {
            const response = await axios.put(`${API_URL}/produits/${id}`,produitData,getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || {message : 'Erreur de connexion updateProduit'};
        }
    },

    // change prix (SuperAdmin)
    updatePrix : async (id , prix) => {
        try {
            const response = await axios.patch(`${API_URL}/produits/${id}/prix`,{prix},getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || {message : 'Erreur de connexion updatePrix'};
        }
    },

    // definir une promotion (SuperAdmin)
    setPromotion : async (id , promoData ) => {
        try {
            const response = await axios.post(`${API_URL}/produits/${id}/promotion`,promoData,getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || {message : 'Erreur de connexion setPromotion'};
        }
    },

    // supprimer un produit (SuperAdmin)
    deleteProduit : async (id) => {
        try {
            const response = await axios.delete(`${API_URL}/produits/${id}`,getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || {message : 'Erreur de connexion deleteProduit'};
        }
    },

    // supprimer une promotion (SuperAdmin)
    removePromotion : async (id) => {
        try {
            const response = await axios.delete(`${API_URL}/produits/${id}/promotion`,getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || {message : 'Erreur de connexion removePromotion'};
        }
    },

    // ============================================
    // RAPPORTS (SuperAdmin uniquement)
    // ============================================

    // Rapport bilan (jour / semaine / mois)
    getRapportBilan: async (periode = 'jour') => {
        try {
            const response = await axios.get(`${API_URL}/rapports/bilan?periode=${periode}`, getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Erreur getRapportBilan' };
        }
    },

    // Rapport date précise
    getRapportDatePrecise: async (date) => {
        try {
            const response = await axios.get(`${API_URL}/rapports/date?date=${date}`, getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Erreur getRapportDatePrecise' };
        }
    },

    // Rapport période personnalisée
    getRapportPeriode: async (dateDebut, dateFin) => {
        try {
            const response = await axios.get(
                `${API_URL}/rapports/periode?dateDebut=${dateDebut}&dateFin=${dateFin}`,
                getConfig()
            );
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Erreur getRapportPeriode' };
        }
    },

    // Télécharger PDF
    exportPDF: async (params = {}) => {
        try {
            const query = new URLSearchParams(params).toString();
            const response = await axios.get(
                `${API_URL}/rapports/export/pdf?${query}`,
                { ...getConfig(), responseType: 'blob' }
            );
            // Déclencher le téléchargement
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `rapport_${params.date || params.periode || 'export'}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            throw error.response?.data || { message: 'Erreur export PDF' };
        }
    },

    // Télécharger Excel
    exportExcel: async (params = {}) => {
        try {
            const query = new URLSearchParams(params).toString();
            const response = await axios.get(
                `${API_URL}/rapports/export/excel?${query}`,
                { ...getConfig(), responseType: 'blob' }
            );
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `rapport_${params.date || params.periode || 'export'}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            throw error.response?.data || { message: 'Erreur export Excel' };
        }
    },

    // ============================================
    // CLIENTS (SuperAdmin uniquement)
    // ============================================

    // Lister tous les clients avec stats
    getAllClients: async (limit = 50, offset = 0, search = '') => {
        try {
            const params = new URLSearchParams();
            params.append('limit', limit);
            params.append('offset', offset);
            if (search) params.append('search', search);

            const response = await axios.get(`${API_URL}/clients?${params}`, getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Erreur getAllClients' };
        }
    },

    // Détails d'un client + produits achetés
    getClientDetails: async (id) => {
        try {
            const response = await axios.get(`${API_URL}/clients/${id}`, getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Erreur getClientDetails' };
        }
    },

    // Historique commandes d'un client
    getClientCommandes: async (id, limit = 50, offset = 0) => {
        try {
            const params = new URLSearchParams();
            params.append('limit', limit);
            params.append('offset', offset);
            const response = await axios.get(`${API_URL}/clients/${id}/commandes?${params}`, getConfig());
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Erreur getClientCommandes' };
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
import axios from 'axios';
const API_URL = '/api/paiements';


//creer une instance axios avec le token
const getConfig = () => {
    const token = localStorage.getItem('token');
    return{
        headers : {
            Authorization : `Bearer ${token}`
        }
    };
};

const paiementService = {
    // Initier un paiement
    initierPaiement: async (commande_id) => {
        const response = await axios.post(
        `${API_URL}/initier`,
        { commande_id },
        getConfig()
        );
        return response.data;
    },

    // Vérifier le statut d'un paiement
    verifierPaiement: async (tap_id) => {
        const response = await axios.get(
        `${API_URL}/verifier/${tap_id}`,
        getConfig()
        );
        return response.data;
    },

    // PayPal : créer l'ordre et obtenir le lien vers PayPal
    initierPaypal: async (commande_id) => {
        const response = await axios.post(
        `${API_URL}/paypal/initier`,
        { commande_id },
        getConfig()
        );
        return response.data;
    },

    // PayPal : capturer le paiement au retour (order_id = ?token=... dans l'URL de retour)
    capturerPaypal: async (order_id) => {
        const response = await axios.post(
        `${API_URL}/paypal/capturer`,
        { order_id },
        getConfig()
        );
        return response.data;
    },

    // Récupérer l'historique des paiements
    getMesPaiements: async () => {
        const response = await axios.get(
        `${API_URL}/historique`,
        getConfig()
        );
        return response.data.data;
    }
};

export default paiementService;
import axios from 'axios';
const API_URL = '/api/commandes';

//La commande est **PERSONNEL** à chaque utilisateur.
//Token JWT = Badge d'accès dans un immeuble

//creer une instance axios avec le token
const getConfig = () => {
    const token = localStorage.getItem('token');
    return{
        headers : {
            Authorization : `Bearer ${token}`
        }
    };
};

const CommandeService = {

    // creer une commande 
    createCommande : async (commandeData) =>{
        const reponse = await axios.post(
            `${API_URL}/create`,
            commandeData,
            getConfig()
        );
        return reponse.data;
    },

    getMesCommande : async (limit = 50 , offset = 0) =>{
            const reponse = await axios.get(
                `${API_URL}?limit=${limit}&offset=${offset}`,
                getConfig()
            );
            return reponse.data.data;
    },

    getMesCommandeDetails : async(commandeId) => {
        const reponse = await axios.get( // get pas besoin un 2em parametre
            `${API_URL}/${commandeId}`,
            getConfig()
        );
        return reponse.data.data;
    },

    cancelCommande : async(commandeId)=> {
        const reponse = await axios.put(
            `${API_URL}/${commandeId}/cancel`,
            {},           // c'est un put il faut mettre un body vide 2ém parametre sinon un bug 
            getConfig()
        );
        return reponse.data;
    },

    calculateFrais : async(type_commande)=>{
        const reponse = await axios.post(
            `${API_URL}/calculate-frais`,   // ← 1. URL
            {type_commande},                // ← 2. BODY (les données)
            getConfig()                     // ← 3. CONFIG (headers + token)
        );
        return reponse.data.data;
    }


};

export default CommandeService;
import axios from 'axios';
const API_URL = '/api/panier';

//Le panier est **PERSONNEL** à chaque utilisateur.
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

const PanierService = {
    
    // chercher le panier 
    getPanier : async () => {
        const reponse = await axios.get(API_URL , getConfig());
        return reponse.data.data;
    },

    // ajouter un produit au panier
    addToPanier : async (produit_id , quantite = 1) => {
        const reponse = await axios.post(`${API_URL}/add` , {produit_id, quantite} , getConfig());
        return reponse.data.data;
    },

    // update quantité d'un item
    updateQuantite : async (itemId ,quantite) => {
        const reponse = await axios.put(`${API_URL}/item/${itemId}` , {quantite} , getConfig());
        return reponse.data.data;
    },

    // supprimer un item du panier
    removeFromPanier : async (itemId) =>{
        const reponse = await axios.delete(`${API_URL}/item/${itemId}`, getConfig());
        return reponse.data.data;
    },

    // vider tous le panier
    clearPanier : async () =>{
        const reponse = await axios.delete(`${API_URL}/clear`,getConfig());
        return reponse.data.data;
    }

};
export default PanierService;


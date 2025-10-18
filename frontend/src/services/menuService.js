import axios from "axios";
const API_URL = '/api';

const meuService = {

    // cherher tous les categories
    getCategories : async() =>{
        const reponse = await axios.get(`${API_URL}/categories`);
        return reponse.data.data;
    },

    // chercher tous les produit (avec filtre optionnel par catéforie)
    getProduit : async (categoriesId = null) =>{
        const url =
        categoriesId ? `${API_URL}/produits?categorie=${categoriesId}`
                    : `${API_URL}/produits` ;
        const reponse = await axios.get(url);
        return reponse.data.data;
    },

    // chercher les produits par ID
    getProduitById : async (id) =>{
        const reponse = await axios.get(`${API_URL}/produits/${id}`);
        return reponse.data.data;
    },

    // chercher les produit populaires à FAIRE
    getProduitPopulaire : async () =>{

    },

    // rechercher des produits
    searchProduits : async (searchTerm)=>{
        const reponse = await axios.get(`${API_URL}/produits/search?q=${searchTerm}`);
        return reponse.data.data;
    }
};
export default meuService;
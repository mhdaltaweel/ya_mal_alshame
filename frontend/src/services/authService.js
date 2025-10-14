import axios from 'axios';

const API_URL = '/api/auth';

// creer une instance axios 
const api = axios.create({
    baseURL:API_URL,
    headers:{
        'Content-Type' : 'application/json'
    }
});

//ajoute le token à chaque requete
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
    }
);


const authService = {
    // inscription
    register : async (userData) => {
        const reponse = await api.post('/register', userData);
        return reponse.data;
    },
    // connexion
    login : async(email , password)=>{
        const reponse = await api.post('/login' , {email , password});
        return reponse.data;
    },
    // recuperer les info de l'utilisateur connecté
    getMe : async() =>{
        const reponse = await api.get('/me');
        return reponse.data;
    },
    // deconnexion
    logout : () =>{
        localStorage.removeItem('token');
    }
};
export default authService;


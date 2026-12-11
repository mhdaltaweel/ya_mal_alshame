import React, { createContext, useState, useContext, useEffect } from 'react';
import authService from '../services/authService';

/**
 * 1. Utilisateur clique sur "Se connecter"
*   └─> handleSubmit() dans Login.js
*   
*2. Appel de login(email, password)
*   └─> Fonction dans AuthContext
*   
*3. AuthContext appelle authService.login()
*   └─> Requête HTTP vers le backend
*   
*4. Backend répond avec { user, token }
*   └─> Retour dans AuthContext
*   
*5. AuthContext met à jour :
*   ├─> setUser(data.user)
*   ├─> localStorage.setItem('token', data.token)
*   └─> setLoading(false)
*   
*6. Tous les composants qui utilisent useAuth()
*   voient user mis à jour
*   └─> Navbar affiche "Bienvenue Jean"
**/

//1. conteneur vide pour stocker les données d'authentification
const AuthContext = createContext();
// AuthProvider = entrepôt qui contient, useAuth = guichet 
//2. value c'est un pont pour accéder aux variables
export const useAuth = () =>{
    const context = useContext(AuthContext);
    if(!context){
        throw new Error('useAuth doit etre utiliser dans AuthProvider');
    }
    return context;
};

//3. le coeur du systeme d'authentification
export const AuthProvider = ({children}) =>{
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // verifie si l'utilisateur connecté au chargement

    useEffect(() =>{
        const checkAuth = async() =>{
            const token = localStorage.getItem('token');
            if(token){
                try {
                    const userData = await authService.getMe();
                    setUser(userData.user);
                } catch (error) {
                    console.error('error lors de la verifie authentification ' , error);
                    
                    // token refusé ou compte supprimé seulement , pas un 429 ou une panne
                    if([401,404].includes(error.response?.status)){
                        localStorage.removeItem('token');
                    }
                }
            }
            setLoading(false);
        }
        checkAuth();
    },[]);

    // registe inscrption
    const register = async (userData) =>{
        try {
            const reponse = await authService.register(userData);
            localStorage.setItem('token',reponse.token);
            setUser(reponse.user);
            return{
                success : true
            };
        } catch (error) {
            return{
                success : false,
                message: error.response?.data?.message || 'Erreur lors de l\'inscription'
            };
        }
    };


    // connexion
    const login = async(email , password) => {
        try {
            const reponse = await authService.login(email,password);
            localStorage.setItem('token',reponse.token);
            setUser(reponse.user);
            return {
                success :true
            };
        } catch (error) {
            return{
                success :false,
                message : error.response?.data?.message || 'error lors la connexion'
            };
        }
    };

    // deconnixion
    const logout = ()=>{
        localStorage.removeItem('token');
        setUser(null);
    };


    //C'est tout ce qui sera accessible via useAuth().
    const value = {
        user,
        loading,
        register,
        login,
        logout,
        isAuthenticated : !!user
    };

    return(
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );

};

// 1. Utilisateur entre email/password dans Login.js
//                      
// 2. Appel de login(email, password) depuis useAuth()
//                      
// 3. AuthContext → authService.login() -> Backend
//                      
// 4. Backend valide et retourne { user, token }
//                      
// 5. AuthContext stocke :
//    - token dans localStorage
//    - user dans l'état
//                      
// 6. TOUS les composants utilisant useAuth()
//    reçoivent automatiquement le nouveau user
//                      
// 7. Navbar affiche "Bienvenue ALTA"
//    Menu affiche "Mon compte"
//    etc.










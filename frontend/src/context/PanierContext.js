import React, { createContext, useState, useContext, useEffect } from 'react';
import panierService from "../services/panierService";
import { useAuth } from "./AuthContext";

const PanierContext = createContext();

export const usePanier = () =>{
    const context = useContext(PanierContext);
    if(!context){
        throw new Error('usePanier doit etre utiliser dans PanierProvider');
    }
    return context;
};


export const PanierProvider = ({children}) => {
    const {isAuthenticated} = useAuth();
    // les valeur là vient de panierController 
    const [panier , setPanier] = useState({
        items :[],
        totaux :{
            nombre_items : 0 , 
            quntite_totale : 0 , 
            total : 0 
        }
    });
    const[loading , setLoading] = useState(false);

    // charger le panier quand l'utilisateur se connecter
    useEffect(() => {
        // si l'utilisateur est connecté
        if(isAuthenticated){
            // fonction à FAIRE
            loadPanier();
        }else{
            // vide le panier utilisateur non connecté
            setPanier({
                items :[],
                totaux :{
                    nombre_items : 0 , 
                    quntite_totale : 0 , 
                    total : 0 
                }
            });
        }// quand y a un changement de isAuthenticated ça rerapplle useEffect
    },[isAuthenticated]); 

    const loadPanier = async () => {
        try {
            setLoading(true);
            const data = await panierService.getPanier();
            setPanier(data);
        } catch (error) {
            console.error('Erreur lors du chargement du panier :' , error);
        }finally{
            setLoading(false);
        }
    };

    //ajouter un produit au panier 
    const addToPanier = async (produit_id, quantite) => {
        try {
            setLoading(true);
            const data = await panierService.addToPanier(produit_id, quantite);
            setPanier(data);
            return{
                success : true,
                message : 'produit ajouter au panier '
            };
        } catch (error) {
            console.error('Erreur lors du chargement du panier :' , error);
            return{
                success : false, 
                message : 'erreur lors ajouter au panier'
            };
        }finally{
            setLoading(false);
        }
    };

    // modifie la quantite d'un item
    const updateQuantite = async (itemId , quantite) => {
        try {
            setLoading(true);
            const data = await panierService.updateQuantite(itemId , quantite);
            setPanier(data);
            return{
                success : true
            };
        } catch (error) {
            console.error('Erreur lors de la mise à jour la quantité :' , error);
            return{
                success : false,
                message : 'erreur lors de la mise à jour la quantité'
            }
        }finally{
            setLoading(false);
        }
    };

    // supprimer un item du panier 
    const removeFromPanier = async (itemId) => {
        try {
            setLoading(true);
            const data = await panierService.removeFromPanier(itemId);
            setPanier(data);
            return{
                success : true
            };
        } catch (error) {
            console.error('Erreur lors supprime un item :' , error);
            return{
                success : false,
                message : 'erreur lors supprime un item'
            };
        }finally{
            setLoading(false);
        }
    };

    // vider tous le panier 
    const clearPanier = async () => {
        try {
            setLoading(true);
            const data = await panierService.clearPanier();
            setPanier(data);
            return { 
                success: true, 
                message: 'Panier vidé' 
            };
        } catch (error) {
            console.error('Erreur lors du vidage :' , error);
            return{
                success : false,
                message : 'erreur lors du vidage'
            };
        }finally{
            setLoading(false)
        }
    };

    const value = {
        panier,
        loading,
        addToPanier,
        updateQuantite,
        removeFromPanier,
        clearPanier,
        refrechPanier : loadPanier
    };

    return(
        <PanierContext.Provider value = {value}>
            {children}
        </PanierContext.Provider>
    );
}


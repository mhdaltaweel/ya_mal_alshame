import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePanier } from '../context/PanierContext';
import './ProduitCard.css';

const ProduitCard = ({ produit }) => {
const navigate = useNavigate();
const { isAuthenticated } = useAuth();
const { addToPanier } = usePanier();
const [adding, setAdding] = useState(false);


const handleClick = () => {
    navigate(`/produit/${produit.id}`);
};

const handleAddToCart = async (e) => {
    e.stopPropagation(); // Empêcher la navigation vers les détails
    
    if (!isAuthenticated) {
        navigate('/login');
        return;
    }

    setAdding(true);
    await addToPanier(produit.id, 1);
    setAdding(false);
};


return (
    <div className="produit-card"/**onClick={handleClick}**/ >
    <div className="produit-card-header">
        {/* <div className="produit-icone">{produit.categorie_icone}</div> */}
        {/* {produit.populaire && (
        <span className="badge badge-populaire">⭐ Populaire</span>
        )}
        {produit.nouveau && (
        <span className="badge badge-nouveau">🆕 Nouveau</span>
        )} */}
    </div>
    <div className="produit-card-body">
        <h3 className="produit-nom">{produit.nom}</h3>
        <p className="produit-categorie">{produit.categorie_nom}</p>
        {produit.description && (
        <p className="produit-description">{produit.description}</p>
        )}
    </div>
    <div className="produit-card-footer">
        <span className="produit-prix">KD {parseFloat(produit.prix).toFixed(3)}</span>
        <button 
            className="btn-ajouter"
            onClick={handleAddToCart}
            disabled={adding}
        >
            {adding ? '...' : 'Ajouter'}
        </button>
    </div>
    </div>
);
};

export default ProduitCard;
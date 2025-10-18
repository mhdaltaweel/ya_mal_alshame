import React from 'react';
import { useNavigate } from 'react-router-dom';
import './ProduitCard.css';

const ProduitCard = ({ produit }) => {
const navigate = useNavigate();


const handleClick = () => {
    navigate(`/produit/${produit.id}`);
};

return (
    <div className="produit-card" onClick={handleClick}>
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
        {/* <span className="produit-prix">KD {produit.prix.toFixed(3)}</span>  */}
        <button className="btn-ajouter">
        Ajouter au panier
        </button>
    </div>
    </div>
);
};

export default ProduitCard;
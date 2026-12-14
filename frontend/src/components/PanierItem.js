import { useState } from 'react';
import {usePanier} from '../context/PanierContext';
import './PanierItem.css';
import formatPrix from '../utils/formatPrix';

const PanierItem = ({item}) => {
    const {updateQuantite , removeFromPanier , loading} = usePanier();
//     Base de données (MySQL)
//    → Backend Model
//    → Backend Controller
//    → Frontend Service
//    → Panier Context
//    → Page Panier
//    → Composant PanierItem (item.quantite)
    const [localQuantite , setLocalQuantite ] = useState(item.quantite);

    const handleQuantiteChange = async (delta) =>{
        const newQuantite = localQuantite + delta;
        if(newQuantite < 1) return;

        setLocalQuantite(newQuantite);
        await updateQuantite(item.id , newQuantite);
    };

    const handleRemove = async () =>{
        if(window.confirm('vous voulez vraiment retirer ce produit du panier ?')){
            await removeFromPanier(item.id);
        }
    };

return (
    <div className="panier-item">
        <div className="panier-item-image">
        {item.image ? (
            <img src={item.image} alt={item.nom_produit} />
        ) : (
            <div className="no-image">📦</div>
        )}
        </div>

        <div className="panier-item-details">
        <h3 className="panier-item-nom">{item.nom_produit}</h3>
        <p className="panier-item-categorie">{item.categorie_nom}</p>
        {item.description && (
            <p className="panier-item-description">{item.description}</p>
        )}
        <p className="panier-item-prix-unitaire">
            {formatPrix(item.prix_unitaire)} / unité
        </p>
        </div>

        <div className="panier-item-actions">
        <div className="quantity-controls">
            <button
            onClick={() => handleQuantiteChange(-1)}
            disabled={loading || localQuantite <= 1}
            className="quantity-btn"
            >
            −
            </button>
            <span className="quantity-value">{localQuantite}</span>
            <button
            onClick={() => handleQuantiteChange(1)}
            disabled={loading}
            className="quantity-btn"
            >
            +
            </button>
        </div>

        <div className="panier-item-total">
            <span className="total-label">Total</span>
            <span className="total-value">
                {formatPrix(item.prix_total)}
            </span>
        </div>

        <button
            onClick={handleRemove}
            disabled={loading}
            className="btn-remove"
            title="Retirer du panier"
        >
            🗑️
        </button>
        </div>
    </div>
    );
};

export default PanierItem;
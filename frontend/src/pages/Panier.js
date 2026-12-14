import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePanier } from '../context/PanierContext';
import PanierItem from '../components/PanierItem';
import './Panier.css';
import formatPrix from '../utils/formatPrix';

const Panier = () => {
  const { isAuthenticated } = useAuth();
  const { panier, loading, clearPanier } = usePanier();
  const navigate = useNavigate();

  // Rediriger si non connecté
  if (!isAuthenticated) {
    return (
      <div className="panier-page">
        <div className="panier-empty">
          <div className="empty-icon">🔒</div>
          <h2>Connexion requise</h2>
          <p>Vous devez être connecté pour accéder à votre panier</p>
          <Link to="/login" className="btn btn-primary">
            Se connecter
          </Link>
        </div>
      </div>
    );
  }

  const handleClearPanier = async () => {
    if (window.confirm('Voulez-vous vraiment vider tout le panier ?')) {
      await clearPanier();
    }
  };

  const handleCommander = () => {
    // Cette fonction sera implémentée dans la prochaine étape
    // alert('La fonctionnalité de commande sera disponible prochainement !');
    navigate('/checkout');
  };

  if (loading && panier.items.length === 0) {
    return (
      <div className="panier-page">
        <div className="loading">
          <div className="spinner"></div>
          <p>Chargement du panier...</p>
        </div>
      </div>
    );
  }

  if (panier.items.length === 0) {
    return (
      <div className="panier-page">
        <div className="panier-empty">
          <div className="empty-icon">🛒</div>
          <h2>Votre panier est vide</h2>
          <p>Découvrez notre menu et ajoutez vos plats préférés</p>
          <Link to="/menu" className="btn btn-primary">
            Voir le menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="panier-page">
      <div className="panier-container">
        <div className="panier-header">
          <h1 className="panier-title">Mon Panier</h1>
          <button
            onClick={handleClearPanier}
            className="btn-clear"
            disabled={loading}
          >
            🗑️ Vider le panier
          </button>
        </div>

        <div className="panier-content">
          <div className="panier-items-section">
            <div className="panier-items-header">
              <h2>Articles ({panier.totaux.nombre_items})</h2>
              <Link to="/menu" className="btn-continuer">
                + Continuer mes achats
              </Link>
            </div>

            <div className="panier-items-list">
              {panier.items.map((item) => (
                <PanierItem key={item.id} item={item} /> // --------++++++++++
              ))}
            </div>
          </div>

          <div className="panier-summary">
            <h2 className="summary-title">Récapitulatif</h2>

            <div className="summary-details">
              <div className="summary-row">
                <span>Nombre d'articles</span>
                <span>{panier.totaux.nombre_items}</span>
              </div>
              <div className="summary-row">
                <span>Quantité totale</span>
                <span>{panier.totaux.quantite_totale}</span>
              </div>
              <div className="summary-divider"></div>
              <div className="summary-row summary-total">
                <span>Total</span>
                <span className="total-amount">
                  {formatPrix(panier.totaux.total)}
                </span>
              </div>
            </div>

            <button
              onClick={handleCommander}
              className="btn-commander"
              disabled={loading}
            >
              Passer la commande
            </button>

            <div className="summary-info">
              <p>✓ Paiement sécurisé</p>
              <p>✓ Livraison rapide</p>
              <p>✓ Garantie satisfaction</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Panier;
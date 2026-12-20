import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import commandeService from '../services/commandeService';
import './CommandeConfirmation.css';
import formatPrix from '../utils/formatPrix';

// en-tête selon le statut : la commande n'est confirmée qu'une fois payée
const getEntete = (status) => {
  switch (status) {
    case 'en_attente':
      return {
        icone: '⏳',
        titre: 'Commande en attente de paiement',
        texte: 'Elle sera préparée après le paiement'
      };
    case 'annulee':
      return {
        icone: '✕',
        titre: 'Commande annulée',
        texte: 'Vous pouvez repasser commande depuis le menu'
      };
    default:
      return {
        icone: '✓',
        titre: 'Commande confirmée !',
        texte: 'Merci pour votre commande'
      };
  }
};

const CommandeConfirmation = () => {
  const { id } = useParams();
  const [commandeDetails, setCommandeDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCommandeDetails();
  }, [id]);

  const loadCommandeDetails = async () => {
    try {
      setLoading(true);
      const data = await commandeService.getMesCommandeDetails(id);
      setCommandeDetails(data);
      setLoading(false);
    } catch (err) {
      console.error('Erreur chargement commande:', err);
      setError('Impossible de charger les détails de la commande');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="confirmation-page">
        <div className="loading">
          <div className="spinner"></div>
          <p>Chargement...</p>
        </div>
      </div>
    );
  }

  if (error || !commandeDetails) {
    return (
      <div className="confirmation-page">
        <div className="error-container">
          <h2>❌ {error || 'Commande non trouvée'}</h2>
          <Link to="/commandes" className="btn btn-primary">
            Voir mes commandes
          </Link>
        </div>
      </div>
    );
  }

  const { commande, items } = commandeDetails;
  const entete = getEntete(commande.status);
  const aPayer = commande.status === 'en_attente';

  return (
    <div className="confirmation-page">
      <div className="confirmation-container">
        
        {/* En-tête selon le statut */}
        <div className="confirmation-header">
          <div className={`success-icon icone-${commande.status}`}>{entete.icone}</div>
          <h1>{entete.titre}</h1>
          <p className="subtitle">{entete.texte}</p>
          <div className="commande-numero">
            Numéro de commande : <strong>{commande.numero_commande}</strong>
          </div>
        </div>

        {/* Détails de la commande */}
        <div className="confirmation-content">

          {aPayer && (
            <div className="rappel-paiement">
              <p>
                Il reste <strong>{formatPrix(commande.total_prix)}</strong> à payer pour confirmer votre commande.
              </p>
              <Link to={`/paiement/${commande.id}`} className="btn btn-payment">
                💳 Payer maintenant
              </Link>
            </div>
          )}
          
          <div className="section">
            <h2>Type de commande</h2>
            <div className="type-badge">
              {commande.type_commande === 'livraison' && '🚚 Livraison'}
              {commande.type_commande === 'a_emporter' && '🎒 À emporter'}
            </div>
          </div>

          {commande.adresse_livraison && (
            <div className="section">
              <h2>Adresse de livraison</h2>
              <p className="address">{commande.adresse_livraison}</p>
            </div>
          )}

          {commande.instructions_speciales && (
            <div className="section">
              <h2>Instructions spéciales</h2>
              <p className="instructions">{commande.instructions_speciales}</p>
            </div>
          )}

          <div className="section">
            <h2>Articles commandés</h2>
            <div className="items-list">
              {items.map((item) => (
                <div key={item.id} className="item-row">
                  <div className="item-info">
                    <span className="item-name">{item.nom_produit}</span>
                    <span className="item-quantity">× {item.quantite}</span>
                  </div>
                  <span className="item-price">
                    {formatPrix(item.sous_total)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="section">
            <h2>Récapitulatif</h2>
            <div className="totals">
              <div className="total-row">
                <span>Sous-total</span>
                <span>{formatPrix(commande.sous_total)}</span>
              </div>
              {parseFloat(commande.frais_livraison) > 0 && (
                <div className="total-row">
                  <span>Frais de livraison</span>
                  <span>{formatPrix(commande.frais_livraison)}</span>
                </div>
              )}
              <div className="total-divider"></div>
              <div className="total-row total-final">
                <span>Total</span>
                <span className="total-amount">
                  {formatPrix(commande.total_prix)}
                </span>
              </div>
            </div>
          </div>

          <div className="section">
            <h2>Statut</h2>
            <div className={`status-badge status-${commande.status}`}>
              {commande.status === 'en_attente' && '⏳ En attente de paiement'}
              {commande.status === 'payee' && '✓ Payée'}
              {commande.status === 'en_livraison' && '🚚 En livraison'}
              {commande.status === 'annulee' && '❌ Annulée'}
            </div>
          </div>

          {commande.status !== 'annulee' && (
            <div className="next-steps">
              <h3>Prochaines étapes</h3>
              <ul>
                <li>✓ Votre commande a été enregistrée</li>
                {aPayer && <li>💳 Paiement à effectuer</li>}
                <li>⏳ {aPayer ? 'Préparation après le paiement' : 'Nous préparons votre commande'}</li>
                <li>
                  {commande.type_commande === 'livraison' && '🚚 Livraison en cours'}
                  {commande.type_commande === 'a_emporter' && '📦 Prête à emporter'}
                </li>
              </ul>
            </div>
          )}

          <div className="actions">
            {aPayer && (
              <Link to={`/paiement/${commande.id}`} className="btn btn-payment">
                💳 Payer maintenant
              </Link>
            )}
            <Link to="/commandes" className="btn btn-primary">
              Voir mes commandes
            </Link>
            <Link to="/menu" className="btn btn-secondary">
              Continuer mes achats
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommandeConfirmation;
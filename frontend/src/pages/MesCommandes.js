import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import commandeService from '../services/commandeService';
import './MesCommandes.css';
import formatPrix from '../utils/formatPrix';

const MesCommandes = () => {
  const { isAuthenticated , loading: authLoading} = useAuth(); // authLoading c'est un renomage
  const navigate = useNavigate();
  const [commandes, setCommandes] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Attendre que le contexte d'authentification finisse de charger
    if (authLoading) {
        return;
    }

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    loadCommandes();
  }, [isAuthenticated,  authLoading ,navigate]); //

  const loadCommandes = async () => {
    try {
      setLoading(true);
      const data = await commandeService.getMesCommande();
      console.log('Données reçues:', data);
      setCommandes(data.commandes);
      setStats(data.stats);
      setLoading(false);
    } catch (err) {
      console.error('Erreur chargement commandes:', err);
      console.error('Détails erreur:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        errorData: err
      });
      setError('Impossible de charger vos commandes');
      setLoading(false);
    }
  };

  const handleCancelCommande = async (commandeId) => {
    if (!window.confirm('Voulez-vous vraiment annuler cette commande ?')) {
      return;
    }

    try {
      await commandeService.cancelCommande(commandeId);
      // Recharger les commandes
      loadCommandes();
    } catch (err) {
      console.error('Erreur annulation:', err);
      alert(err.response?.data?.message || 'Impossible d\'annuler la commande');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusLabel = (status) => {
    const labels = {
      'en_attente': '⏳ En attente de paiement',
      'payee': '✓ Payée',
      'en_livraison': '🚚 En livraison'//,
      /*'annulee': '❌ Annulée'*/
    };
    return labels[status] || status;
  };

  if (loading) {
    return (
      <div className="mes-commandes-page">
        <div className="loading">
          <div className="spinner"></div>
          <p>Chargement de vos commandes...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mes-commandes-page">
        <div className="error-container">
          <h2>❌ {error}</h2>
          <button onClick={loadCommandes} className="btn btn-primary">
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mes-commandes-page">
      <div className="mes-commandes-container">
        
        <div className="page-header">
          <h1>Mes Commandes</h1>
          {stats && (
            <div className="stats-summary">
              <div className="stat-item">
                <span className="stat-value">{stats.total_commandes || 0}</span>
                <span className="stat-label">Commandes</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">
                  {formatPrix(stats.montant_total || 0)}
                </span>
                <span className="stat-label">Total dépensé {stats.total_commandes} </span>
              </div>
            </div>
          )}
        </div>

        {commandes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <h2>Aucune commande</h2>
            <p>Vous n'avez pas encore passé de commande</p>
            <Link to="/menu" className="btn btn-primary">
              Découvrir le menu
            </Link>
          </div>
        ) : (
          <div className="commandes-list">
            {commandes.map((commande) => (
              <div key={commande.id} className="commande-card">
                
                <div className="commande-header">
                  <div className="commande-info">
                    <h3>{commande.numero_commande}</h3>
                    <p className="commande-date">
                      {formatDate(commande.date_commande)}
                    </p>
                  </div>
                  <div className={`commande-status status-${commande.status}`}>
                    {getStatusLabel(commande.status)}
                  </div>
                </div>

                <div className="commande-body">
                  <div className="commande-details">
                    <div className="detail-item">
                      <span className="detail-label">Type :</span>
                      <span className="detail-value">
                        {commande.type_commande === 'livraison' && '🚚 Livraison'}
                        {commande.type_commande === 'a_emporter' && '🎒 À emporter'}
                        {/*commande.type_commande === 'sur_place' && '🍽️ Sur place'*/}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Articles :</span>
                      <span className="detail-value">{commande.nombre_items}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Total :</span>
                      <span className="detail-value price">
                        {formatPrix(commande.total_prix)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="commande-footer">
                  {commande.status === 'en_attente' && (
                    <Link to={`/paiement/${commande.id}`} className="btn btn-payment">
                      💳 Payer maintenant
                    </Link>
                  )}
                  <Link 
                    to={`/commande/${commande.id}`} 
                    className="btn btn-details"
                  >
                    Voir les détails
                  </Link>
                  {commande.status === 'en_attente' && (
                    <button 
                      onClick={() => handleCancelCommande(commande.id)}
                      className="btn btn-cancel"
                    >
                      Annuler
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MesCommandes;
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import adminService from '../../services/adminService';
import './ClientDetails.css';

const ClientDetails = () => {
    const { id } = useParams();
    const [client, setClient] = useState(null);
    const [produitsAchetes, setProduitsAchetes] = useState([]);
    const [commandes, setCommandes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('produits');

    useEffect(() => {
        loadClientData();
    }, [id]);

    const loadClientData = async () => {
        try {
            setLoading(true);
            setError(null);

            const [detailsRes, commandesRes] = await Promise.all([
                adminService.getClientDetails(id),
                adminService.getClientCommandes(id)
            ]);

            setClient(detailsRes.data.client);
            setProduitsAchetes(detailsRes.data.produits_achetes || []);
            setCommandes(commandesRes.data.commandes || []);
        } catch (err) {
            setError(err.message || 'Erreur de chargement');
        } finally {
            setLoading(false);
        }
    };

    const getStatusLabel = (status) => {
        const labels = {
            'en_attente': 'En Attente', 'payee': 'Payée',
            'acceptee': 'Acceptée', 'en_livraison': 'En Livraison',
            'annulee': 'Annulée'
        };
        return labels[status] || status;
    };

    if (loading) return <div className="admin-loading">Chargement...</div>;
    if (error) return <div className="admin-error">Erreur: {error}</div>;
    if (!client) return <div className="admin-error">Client non trouvé</div>;

    return (
        <div className="client-details">
            <div className="page-header">
                <h1>Fiche Client</h1>
                <Link to="/admin/clients" className="back-btn">Retour</Link>
            </div>

            {/* Profil Client */}
            <div className="client-profile">
                <div className="profile-info">
                    <div className="avatar">
                        {client.prenom[0]}{client.nom[0]}
                    </div>
                    <div className="info-text">
                        <h2>{client.prenom} {client.nom}</h2>
                        <p className="email">{client.email}</p>
                        <p className="phone">{client.telephone}</p>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="client-stats">
                <div className="stat-card">
                    <p className="stat-label">Commandes</p>
                    <p className="stat-value">{client.nb_commandes}</p>
                </div>
                <div className="stat-card highlight">
                    <p className="stat-label">Total Dépensé</p>
                    <p className="stat-value">{parseFloat(client.total_depense || 0).toFixed(3)} KD</p>
                </div>
                <div className="stat-card">
                    <p className="stat-label">Panier Moyen</p>
                    <p className="stat-value">{parseFloat(client.panier_moyen || 0).toFixed(3)} KD</p>
                </div>
                <div className="stat-card">
                    <p className="stat-label">Annulées</p>
                    <p className="stat-value">{client.commandes_annulees || 0}</p>
                </div>
                <div className="stat-card">
                    <p className="stat-label">Première Commande</p>
                    <p className="stat-value small">
                        {client.premiere_commande
                            ? new Date(client.premiere_commande).toLocaleDateString('fr-FR')
                            : '—'}
                    </p>
                </div>
                <div className="stat-card">
                    <p className="stat-label">Dernière Commande</p>
                    <p className="stat-value small">
                        {client.derniere_commande
                            ? new Date(client.derniere_commande).toLocaleDateString('fr-FR')
                            : '—'}
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="detail-tabs">
                <button
                    className={activeTab === 'produits' ? 'tab active' : 'tab'}
                    onClick={() => setActiveTab('produits')}
                >
                    Produits Achetés ({produitsAchetes.length})
                </button>
                <button
                    className={activeTab === 'commandes' ? 'tab active' : 'tab'}
                    onClick={() => setActiveTab('commandes')}
                >
                    Historique Commandes ({commandes.length})
                </button>
            </div>

            {/* Tab: Produits Achetés */}
            {activeTab === 'produits' && (
                <div className="tab-content">
                    {produitsAchetes.length === 0 ? (
                        <div className="no-data">Aucun produit acheté</div>
                    ) : (
                        <table className="detail-table">
                            <thead>
                                <tr>
                                    <th>Produit</th>
                                    <th>Qté Totale</th>
                                    <th>Total Dépensé</th>
                                    <th>Nb Commandes</th>
                                    <th>Dernier Achat</th>
                                </tr>
                            </thead>
                            <tbody>
                                {produitsAchetes.map((p, i) => (
                                    <tr key={i}>
                                        <td><strong>{p.nom_produit}</strong></td>
                                        <td className="center">{p.quantite_totale}</td>
                                        <td className="amount">
                                            {parseFloat(p.total_depense || 0).toFixed(3)} KD
                                        </td>
                                        <td className="center">{p.nb_commandes}</td>
                                        <td>
                                            {new Date(p.dernier_achat).toLocaleDateString('fr-FR')}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}

            {/* Tab: Historique Commandes */}
            {activeTab === 'commandes' && (
                <div className="tab-content">
                    {commandes.length === 0 ? (
                        <div className="no-data">Aucune commande</div>
                    ) : (
                        <table className="detail-table">
                            <thead>
                                <tr>
                                    <th>N° Commande</th>
                                    <th>Date</th>
                                    <th>Type</th>
                                    <th>Total</th>
                                    <th>Statut</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {commandes.map(cmd => (
                                    <tr key={cmd.id} className={cmd.est_annulee ? 'row-cancelled' : ''}>
                                        <td>{cmd.numero_commande}</td>
                                        <td>{new Date(cmd.date_commande).toLocaleDateString('fr-FR')}</td>
                                        <td>
                                            {{ livraison: 'Livraison', a_emporter: 'À emporter', sur_place: 'Sur place' }[cmd.type_commande] || cmd.type_commande}
                                        </td>
                                        <td className="amount">{parseFloat(cmd.total_prix).toFixed(3)} KD</td>
                                        <td>
                                            <span className={`status-badge status-${cmd.status}`}>
                                                {getStatusLabel(cmd.status)}
                                            </span>
                                        </td>
                                        <td>
                                            <Link to={`/admin/commandes/${cmd.id}`} className="view-link">
                                                Voir
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}
        </div>
    );
};

export default ClientDetails;

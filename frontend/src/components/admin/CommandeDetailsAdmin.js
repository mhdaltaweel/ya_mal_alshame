import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import adminService from '../../services/adminService';
import { Link } from 'react-router-dom';
import './CommandeDetailsAdmin.css';
import formatPrix from '../../utils/formatPrix';

const CommandeDetailsAdmin = () => {
    const { id } = useParams();
    const [commande, setCommande] = useState(null);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [cancelReason, setCancelReason] = useState('');

    useEffect(() => {
        loadCommandeDetails();
    }, [id]);

    const loadCommandeDetails = async () => {
        try {
            setLoading(true);
            const response = await adminService.getCommandeDetails(id);
            setCommande(response.data.commande);
            setItems(response.data.items);
        } catch (err) {
            setError(err.message || 'Erreur de chargement');
        } finally {
            setLoading(false);
        }
    };

    const handleAccepter = async () => {
        if (!window.confirm('Confirmer l\'acceptation de cette commande?')) return;
        
        try {
            setActionLoading(true);
            await adminService.accepterCommande(id);
            alert('Commande acceptée avec succès!');
            loadCommandeDetails(); // Recharger les données
        } catch (err) {
            alert(err.message || 'Erreur lors de l\'acceptation');
        } finally {
            setActionLoading(false);
        }
    };

    const handleAnnuler = async () => {
        if (!cancelReason.trim()) {
            alert('Veuillez fournir une raison d\'annulation');
            return;
        }

        try {
            setActionLoading(true);
            await adminService.annulerCommande(id, cancelReason);
            alert('Commande annulée avec succès!');
            setShowCancelModal(false);
            loadCommandeDetails();
        } catch (err) {
            alert(err.message || 'Erreur lors de l\'annulation');
        } finally {
            setActionLoading(false);
        }
    };

    const handleMettreEnLivraison = async () => {
        if (!window.confirm('Marquer cette commande comme en livraison?')) return;
        
        try {
            setActionLoading(true);
            await adminService.mettreEnLivraison(id);
            alert('Commande mise en livraison!');
            loadCommandeDetails();
        } catch (err) {
            alert(err.message || 'Erreur lors de la mise en livraison');
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) return <div className="loading">Chargement...</div>;
    if (error) return <div className="error">Erreur: {error}</div>;
    if (!commande) return <div className="error">Commande introuvable</div>;

    return (
        <div className="commande-details-admin">
            <div className="details-header">
                <h1>Commande #{commande.numero_commande}</h1>
                <Link to='/admin/commandes' className="back-btn">
                    Retour
                </Link>
            </div>

            <div className="details-grid">
                {/* Info Client */}
                <div className="detail-card">
                    <h3>Informations Client</h3>
                    <p><strong>Nom:</strong> {commande.user_nom} {commande.user_prenom}</p>
                    <p><strong>Email:</strong> {commande.user_email}</p>
                    <p><strong>Téléphone:</strong> {commande.user_telephone}</p>
                </div>

                {/* Info Commande */}
                <div className="detail-card">
                    <h3>Informations Commande</h3>
                    <p><strong>Date:</strong> {new Date(commande.date_commande).toLocaleString('fr-FR')}</p>
                    <p><strong>Type:</strong> {commande.type_commande}</p>
                    <p><strong>Statut:</strong> 
                        <span className={`status-badge status-${commande.status}`}>
                            {commande.status}
                        </span>
                    </p>
                </div>

                {/* Adresse Livraison */}
                {commande.adresse_livraison && (
                    <div className="detail-card full-width">
                        <h3>Adresse de Livraison</h3>
                        <p>{commande.adresse_livraison}</p>
                    </div>
                )}

                {/* Instructions */}
                {commande.instructions_speciales && (
                    <div className="detail-card full-width">
                        <h3>Instructions Spéciales</h3>
                        <p>{commande.instructions_speciales}</p>
                    </div>
                )}
            </div>

            {/* Produits */}
            <div className="items-section">
                <h3>Produits Commandés</h3>
                <table className="items-table">
                    <thead>
                        <tr>
                            <th>Produit</th>
                            <th>Quantité</th>
                            <th>Prix Unitaire</th>
                            <th>Sous-total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map(item => (
                            <tr key={item.id}>
                                <td>{item.nom_produit}</td>
                                <td>{item.quantite}</td>
                                <td>{formatPrix(item.prix_unitaire)}</td>
                                <td>{formatPrix(item.sous_total)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Totaux */}
            <div className="totaux">
                <div className="total-line">
                    <span>Sous-total:</span>
                    <span>{formatPrix(commande.sous_total)}</span>
                </div>
                <div className="total-line">
                    <span>Frais de livraison:</span>
                    <span>{formatPrix(commande.frais_livraison)}</span>
                </div>
                {commande.montants_reduction > 0 && (
                    <div className="total-line">
                        <span>Réduction:</span>
                        <span>-{formatPrix(commande.montants_reduction)}</span>
                    </div>
                )}
                <div className="total-line total-final">
                    <span>Total:</span>
                    <span>{formatPrix(commande.total_prix)}</span>
                </div>
            </div>

            {/* Actions */}
            <div className="actions-section">
                {commande.status === 'payee' && !commande.est_annulee && (
                    <button 
                        onClick={handleAccepter} 
                        disabled={actionLoading}
                        className="action-btn btn-accept"
                    >
                        {actionLoading ? 'Traitement...' : 'Accepter'}
                    </button>
                )}

                {commande.status === 'acceptee' && !commande.est_annulee && (
                    <button 
                        onClick={handleMettreEnLivraison} 
                        disabled={actionLoading}
                        className="action-btn btn-delivery"
                    >
                        {actionLoading ? 'Traitement...' : 'Mettre en Livraison'}
                    </button>
                )}

                {!commande.est_annulee && (
                    <button 
                        onClick={() => setShowCancelModal(true)}
                        disabled={actionLoading}
                        className="action-btn btn-cancel"
                    >
                        Annuler
                    </button>
                )}
            </div>

            {/* Modal Annulation */}
            {showCancelModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Annuler la Commande</h3>
                        <textarea
                            placeholder="Raison de l'annulation..."
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            rows="4"
                        />
                        <div className="modal-actions">
                            <button 
                                onClick={handleAnnuler}
                                disabled={actionLoading}
                                className="confirm-btn"
                            >
                                Confirmer
                            </button>
                            <button 
                                onClick={() => setShowCancelModal(false)}
                                className="cancel-btn"
                            >
                                Annuler
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CommandeDetailsAdmin;

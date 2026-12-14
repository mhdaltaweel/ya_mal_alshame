import { useAuth } from '../context/AuthContext';
import { useParams , useNavigate} from 'react-router-dom';
import commandeService from '../services/commandeService';
import paiementService from '../services/paiementService';
import './Paiement.css';
import { useEffect, useState } from 'react';
import formatPrix from '../utils/formatPrix';
import { TAP_ACTIF } from '../utils/paiementConfig';




const Paiement = () =>{

    const {commande_id} = useParams();
    const{isAuthenticated} = useAuth();
    const navigate = useNavigate();

    const [ commande , SetCommande ] = useState(null);
    const [ loading , setLoading ] = useState(true);
    const [ processing , setProcessing ] = useState(false);
    const [ error , setError] = useState('');

    useEffect(() =>{
        if(!isAuthenticated){
            navigate('/loading');
            return;
        }

        // fonction load commande à FAIRE
        loadCommande();
    },[isAuthenticated , commande_id , navigate]);

    const loadCommande = async () => {
        try {
            setLoading(true);
            const data = await commandeService.getMesCommandeDetails(commande_id);

            if(!data || !data.commande){
                setError('commande non trouvée');
                setLoading(false);
                return
            }

            // verifier que la commande est en attente
            if(data.commande.status !== 'en_attente'){
                setError('cette commande ne peut pas etre payée');
                setLoading(false);
                return;
            }

            SetCommande(data);
            setLoading(false);

        } catch (error) {
            console.error('Erreur chargement commande:', error);
            setError('Impossible de charger la commande');
            setLoading(false);
        }
    };

    const handlePayWithTap = async () => {
        setProcessing(true);
        setError('');

        try {
            // Initier le paiement via Tap
            const response = await paiementService.initierPaiement(commande_id);

        if (response.success && response.data.redirect_url) {

            // Sauvegarder l'ID de transaction pour vérification ultérieure
            localStorage.setItem('tap_charge_id', response.data.tap_charge_id);
            localStorage.setItem('commande_paiement_id', commande_id);
            
            // Rediriger vers la page de paiement Tap
            window.location.href = response.data.redirect_url;

        } else {
            throw new Error('Erreur lors de la création du paiement');
        }
        } catch (err) {
            console.error('Erreur paiement:', err);
            setError(err.response?.data?.message || 'Erreur lors du paiement');
            setProcessing(false);
        }
    };
    if (loading) {
        return (
            <div className="paiement-page">
                <div className="loading">
                <div className="spinner"></div>
                    <p>Chargement...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="paiement-page">
                <div className="error-container">
                    <h2>❌ {error}</h2>
                        <button onClick={() => navigate('/commandes')} className="btn btn-primary">
                            Retour aux commandes
                        </button>
                </div>
            </div>
        );
    }

    return (
        <div className="paiement-page">
        <div className="paiement-container">
            <h1 className="paiement-title">Paiement de la commande</h1>

            <div className="paiement-content">
            {/* Récapitulatif de la commande */}
            <div className="commande-summary">
                <h2>Récapitulatif</h2>
                
                <div className="summary-section">
                <div className="summary-row">
                    <span>Numéro de commande</span>
                    <strong>{commande.commande.numero_commande}</strong>
                </div>
                <div className="summary-row">
                    <span>Type</span>
                    <span>
                    {commande.commande.type_commande === 'livraison' && '🚚 Livraison'}
                    {commande.commande.type_commande === 'a_emporter' && '🎒 À emporter'}
                    </span>
                </div>
                <div className="summary-row">
                    <span>Nombre d'articles</span>
                    <span>{commande.items.length}</span>
                </div>
                </div>

                <div className="summary-section">
                <div className="summary-row">
                    <span>Sous-total</span>
                    <span>{formatPrix(commande.commande.sous_total)}</span>
                </div>
                {parseFloat(commande.commande.frais_livraison) > 0 && (
                    <div className="summary-row">
                    <span>Frais de livraison</span>
                    <span>{formatPrix(commande.commande.frais_livraison)}</span>
                    </div>
                )}
                <div className="summary-divider"></div>
                <div className="summary-row summary-total">
                    <span>Total à payer</span>
                    <span className="total-amount">
                    {formatPrix(commande.commande.total_prix)}
                    </span>
                </div>
                </div>
            </div>

            {/* Méthodes de paiement */}
            <div className="payment-methods">
                <h2>Choisissez votre mode de paiement</h2>

                {!TAP_ACTIF && (
                <div className="payment-info">
                <p>💡 Le paiement en ligne sera bientôt disponible.</p>
                </div>
                )}

                {TAP_ACTIF && (
                <>
                <button
                className="payment-method-btn tap-btn"
                onClick={handlePayWithTap}
                disabled={processing}
                >
                <div className="payment-method-content">
                    <div className="payment-method-icon">
                    💳
                    </div>
                    <div className="payment-method-info">
                    <h3>Payer par carte bancaire</h3>
                    <p>Paiement sécurisé via Tap - Visa, Mastercard, Knet</p>
                    </div>
                </div>
                {processing && <div className="spinner-small"></div>}
                </button>

                <div className="payment-info">
                <h3>💡 Informations de paiement</h3>
                <ul>
                    <li>✓ Paiement 100% sécurisé avec Tap Payment</li>
                    <li>✓ Accepte les cartes Visa, Mastercard et Knet</li>
                    <li>✓ Vos informations bancaires ne sont jamais stockées</li>
                    <li>✓ Confirmation immédiate par email</li>
                </ul>
                </div>
                </>
                )}

                {error && <div className="error-message">{error}</div>}
            </div>
            </div>
        </div>
        </div>
    );



};

export default Paiement;
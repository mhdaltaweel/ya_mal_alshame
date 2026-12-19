import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams , useNavigate} from 'react-router-dom';
import paiementService from '../services/paiementService';
import { usePanier } from '../context/PanierContext';
import './PaymentSuccess.css';
import formatPrix from '../utils/formatPrix';

const PaymentSuccess = () =>{
    // (pas setSearchParams)
    // on a juste besoin de lire les paramètres de l'URL, pas de les modifier.
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { refrechPanier } = usePanier();
    const [loading , setLoading] = useState(true);
    const [paiementStatus , setPaiementStatus] = useState(null);
    const [error , setError] = useState('');

    // une seule vérification par page : en développement, React.StrictMode lance
    // les effets 2 fois, ce qui enverrait 2 captures PayPal en même temps
    const dejaVerifie = useRef(false);

    useEffect(() => {
    if (dejaVerifie.current) return;
    dejaVerifie.current = true;

    const verifierPaiement = async () => {
        try {
            // retour PayPal : /paiement/paypal/retour?token=<id de l'ordre>&PayerID=...
            const paypalOrderId = searchParams.get('token');

            let reponse;
            let commandeId;

            if (paypalOrderId) {
                // capturer le paiement (le backend vérifie tout avant de prendre l'argent)
                reponse = await paiementService.capturerPaypal(paypalOrderId);
                commandeId = reponse.data?.commande_id;
            } else {
                // retour Tap (désactivé pour le moment)
                const tapId = searchParams.get('tap_id');
                const savedTapId = localStorage.getItem('tap_charge_id');
                commandeId = localStorage.getItem('commande_paiement_id');

                const chargeId = tapId || savedTapId;

                if (!chargeId || !commandeId) {
                    setError('Paiement non trouvée');
                    setLoading(false);
                    return;
                }

                reponse = await paiementService.verifierPaiement(chargeId);
            }

            if (reponse.success) {
                setPaiementStatus(reponse.data);

                localStorage.removeItem('tap_charge_id');
                localStorage.removeItem('commande_paiement_id');

                // vider le panier côté frontend après paiement réussi
                if (reponse.data.statut === 'reussi') {
                    await refrechPanier();
                }

                if (reponse.data.statut === 'reussi' && commandeId) {
                    setTimeout(() => {
                        navigate(`/commande/confirmation/${commandeId}`);
                    }, 3000);
                }
            } else {
                setError('Impossible de verifier le paiement');
            }

            setLoading(false);

        } catch (error) {
            console.error('Erreur chargement paiement:', error);
            setError(error.response?.data?.message || 'Erreur lors de la verification du paiement');
            setLoading(false);
        }
    };

    verifierPaiement();

}, [searchParams, navigate]);


    // useEffect(() => {
    //     // appelle fonction verifier paiement
    //     verifierPaiement();
    // },[verifierPaiement]);
        
    // const verifierPaiement = async () =>{
    //     try {
            
    //         // cherhcre les parametres de Tap
    //         const tapId = searchParams.get('tap_id');
    //         const savedTapId = localStorage.getItem('tap_charge_id');
    //         const commandeId = localStorage.getItem('commande_paiement_id');

    //         const chargeId = tapId || savedTapId;

    //         if(!chargeId || !commandeId){
    //             setError('Paiement non trouvée');
    //             setLoading(false);
    //             return;
    //         }

    //         // verifier le statut de paiement puis update le state de payement
    //         const reponse = await paiementService.verifierPaiement(chargeId);

    //         if(reponse.success){
    //             setPaiementStatus(reponse.data);
                
    //             // nettoyer le localstorage
    //             localStorage.removeItem('tap_charge_id');
    //             localStorage.removeItem('commande_paiement_id');

    //             // rediriger vers la confitmation de commande apres 3 secondes 
    //             if(reponse.data.statut === 'reussi' && commandeId){
    //                 setTimeout(() => {
    //                     navigate(`/commande/confirmation/${commandeId}`);
    //                 }, 3000);
    //             }
    //         }else{
    //             setError('Impossible de verifier le paiement');
    //         }
    //         setLoading(false);
    //     } catch (error) {
    //         console.error('Erreur chargement paiement:', error);
    //         setError('Erreur lors de la verification du paiement');
    //         setLoading(false);
    //     }
    // };

    if(loading){
        return(
            <div className="payment-success-page">
                <div className="loading">
                    <div className="spinner"></div>
                    <p>vérification du paiement en cours...</p>
                </div>
            </div>
        )
    };

    if(error){
        return(
            <div className='payment-success-page'>
                <div className='payment-result error'>
                    <div className='result-icon'>❌</div>
                    <h1>Erreur</h1>
                    <p>{error}</p>
                    <button onClick={() => navigate('/commandes')} className='btn btn-primary'>
                        Retour aux commandes
                    </button>
                </div>
            </div>
        );
    }

    if(paiementStatus?.statut === 'reussi'){
        return(
            <div className='payment-success-page success'>
                <div className='payment-result'>
                    <div className='result-icon success-icon'>✓</div>
                    <h1>Paiement reussi</h1>
                    <p className='success-message'>
                        votre paiement de <strong>{formatPrix(paiementStatus.montant)}</strong> a été effectuer avec success
                    </p>
                    <div className='payment-details'>
                        <div className='detail-row'>
                            <span>commande</span>
                            <strong>#{paiementStatus.commande_id}</strong>
                        </div>
                        <div className='detail-row'>
                            <span>Statut</span>
                            <span className='status-badge success'>Réussi</span>
                        </div>
                    </div>
                    <p className='redirect-message'>
                        Vous serez redirigé vers la page de confirmation de commande sous peu.
                    </p>
                    <div className='spinner-small'></div>
                </div>
            </div>
        );
    }

    if (paiementStatus?.statut === 'echoue') {
        return (
        <div className="payment-success-page error">
            <div className="payment-result">
                <div className="result-icon error-icon">❌</div>
                    <h1>Paiement échoué</h1>
                    <p className="error-message">
                        Le paiement n'a pas pu être traité. Veuillez réessayer.
                    </p>
                    <div className="actions">
                        <button 
                        onClick={() => navigate(`/paiement/${paiementStatus.commande_id}`)} 
                        className="btn btn-primary"
                        >
                        Réessayer le paiement
                        </button>
                        <button 
                        onClick={() => navigate('/commandes')} 
                        className="btn btn-secondary"
                        >
                        Retour aux commandes
                        </button>
                    </div>
            </div>
        </div>
        );
    }

    // paiement plus valable : commande annulée, ou une autre tentative de paiement a été lancée
    if (paiementStatus?.statut === 'annule') {
        return (
        <div className="payment-success-page error">
            <div className="payment-result">
                <div className="result-icon error-icon">⚠️</div>
                    <h1>Paiement non effectué</h1>
                    <p className="error-message">
                        Ce paiement n'est plus valable (commande annulée ou autre paiement en cours).
                        Aucun montant n'a été débité.
                    </p>
                    <div className="actions">
                        <button
                        onClick={() => navigate('/commandes')}
                        className="btn btn-primary"
                        >
                        Retour aux commandes
                        </button>
                    </div>
            </div>
        </div>
        );
    }

    return (
        <div className="payment-success-page">
            <div className="payment-result">
                <div className="result-icon">⏳</div>
                <h1>Paiement en cours de traitement</h1>
                <p>Nous vérifions votre paiement. Veuillez patienter...</p>
            </div>
        </div>
    );

};

export default PaymentSuccess;
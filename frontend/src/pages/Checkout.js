import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import  { usePanier } from '../context/PanierContext'
import { useNavigate } from 'react-router-dom';
import CommandeService from '../services/commandeService';
import './Checkout.css';


const Checkout = () =>{
    const { isAuthenticated ,user} = useAuth();
    const { panier } = usePanier();
    const navigate = useNavigate();

    const [formData , setFormData] = useState({
        type_commande : 'livraison',
        adresse_livraison :'',
        instructions_speciales : ''
    });
    const [frais , setFrais] = useState({
        sous_total : 0,
        frais_livraison : 0,
        total_prix : 0,
        livraison_gratuite :false
    });

    const [loading , setLoading] = useState(false);
    const [error , setError] = useState('');


    // rediger si non connecté ou panier vide
    useEffect(()=> {
        if(!isAuthenticated){
            navigate('/login');
            return;
        }

        if(panier.items.length === 0){
            navigate('/panier');
            return;
        }
        // calcule les frais localament base sur les données du panier
        // const sous_total = parseFloat(panier.totaux.total || 0);
        // let frais_livraison = 0;
        
        // if (formData.type_commande === 'livraison') {
        //     frais_livraison = sous_total >= 10 ? 0 : 1;
        // }
    
        // const total_prix = sous_total + frais_livraison;
        
        // setFrais({
        //     sous_total,
        //     frais_livraison,
        //     total_prix,
        //     livraison_gratuite: sous_total >= 10
        // });

        // calculer les frais initiaux
        calculateFrais('livraison');
    },[isAuthenticated , panier.items.length , navigate]);

    // fonction pour faire l'appel calcule frais livraison
    const calculateFrais = async (type) =>{
        try {
            const data = await CommandeService.calculateFrais(type);
            setFrais(data);
        } catch (error) {
            console.error('erreur calcul fairs :', error);
            setError('Erreur lors du calcul des frais de livraison');
        }
    };

    const handleTypeChange = (e) => {
        const type = e.target.value;
        setFormData({...formData, type_commande:type});
        calculateFrais(type);
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name] : e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // validation 
        if (formData.type_commande === 'livraison' && ! formData.adresse_livraison.trim()){
            setError('veuillez entrer une adresse de livraison');
            return;
        }
        setLoading(true);
        try {
            const reponse = await CommandeService.createCommande(formData);
            if(reponse.success){
                //rediriger vers la page de cofimation
                navigate(`/commande/confirmation/${reponse.data.commande_id}`);
            }
        } catch (error) {
            console.error('Erreur création commande:', error);
            setError(error.response?.data?.message || 'Erreur lors de la création de la commande');
            setLoading(false);
        }
    };

    return(
        <div className='checkout-page'>
            <div className='checkout-container'>
                <h1 className='checkout-title'>Finaliser la commande</h1>

                <div className='checkout-content'>
                    {/* Formulaire */}
                    <div className='checkout-form-section'>
                        <form onSubmit={handleSubmit}>

                            {/* type de commande */}
                            <div className='form-section'>
                                <h2>Type de commande</h2>
                                <div className='type-commande-options'>
                                    <label className={`type-option ${formData.type_commande === 'livraison' ? 'active' : ''}`}>
                                        <input 
                                            type='radio'
                                            name='type_commande'
                                            value='livraison'
                                            checked={formData.type_commande === 'livraison'}
                                            onChange={handleTypeChange}
                                        />
                                        <span className='type-icon'>🚚</span>
                                        <span className='type-label'>livraison</span>
                                    </label>

                                    <label className={`type-option ${formData.type_commande === 'a_emporter' ? 'active' : ''}`}>
                                        <input 
                                            type='radio'
                                            name='type_commande'
                                            value='a_emporter'
                                            checked={formData.type_commande === 'a_emporter'}
                                            onChange={handleTypeChange}
                                        />
                                        <span className='type-icon'>🎒</span>
                                        <span className='type-label'>à emporter</span>
                                    </label>
                                </div>
                            </div>

                            {/** adresse de livrasion */}
                            {formData.type_commande === 'livraison' && (
                                <div className='form-section'>
                                    <h2>Adresse de livraison</h2>
                                    <textarea
                                        name='adresse_livraison'
                                        value={formData.adresse_livraison}
                                        onChange={handleChange}
                                        placeholder='Entrez votre adresse complete ...'
                                        required
                                        className='form-textarea'
                                    />
                                    {frais.livraison_gratuite ? (
                                        <p className='delivery-notice success'>
                                            livraison gratuite pour les commandes de plus de 10 KD
                                        </p>
                                    ) : (
                                        <p className='delivery-notice'>
                                            Frais de livraion : {frais.frais_livraison.toFixed(3)} KD
                                            <br/>
                                            <small>livraion gratuite à partir de 10 KD</small>
                                        </p>
                                    )}
                                </div>
                            )}

                            {/**Instruction spéciales */}
                            <div className='form-section'>
                                <h2>Instruction spéciales (optionnel)</h2>
                                <textarea
                                    name='instructions_speciales'
                                    value={formData.instructions_speciales}
                                    onChange={handleChange}
                                    placeholder='Allergies , préférences , instructions pour le livreur ...'
                                    rows='3'
                                    className='form-textarea'
                                />
                            </div>

                            {error && <div className='error-message'>{error}</div>}
                            <button
                                type='submit'
                                className='btn-valider'
                                disabled={loading}
                            >
                                {loading ? 'traitement ...' : 'Valider la commande'}
                            </button>
                        </form>
                    </div>

                    {/**récapitulatif */}
                    <div className='checkout-summary'>
                        <h2>Récapitulatif</h2>
                        <h3>Articles ({panier.totaux.nombre_items})</h3>
                        {panier.items.map((item) =>(
                            <div key={item.id} className='summary-item'>
                                <span className='item-name'>
                                    {item.nom_produit} {item.prix_unitaire} × {item.quantite} 
                                </span>
                                <span className='item-price'>
                                    {parseFloat(item.prix_total).toFixed(3)} KD
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className='summary-total'>
                        <div className='summary-row'>
                            <span>sous_total </span>
                            <span>KD {parseFloat(panier.totaux.total).toFixed(3)}</span>
                            
                        </div>
                        {formData.type_commande === 'livraison' && (
                            <div className='summary-row'>
                                <span>Frais de livraison</span>
                                <span>
                                    {frais.livraison_gratuite ? (
                                        <span className='free'>Gratuit</span>
                                    ):(
                                        `KD ${frais.frais_livraison.toFixed(3)}`
                                    )}
                                </span>
                            </div> 
                        )}
                        <div className="summary-divider"></div>
                        <div className="summary-row summary-total">
                            <span>Total</span>
                            <span className="total-amount">
                                KD {frais.total_prix.toFixed(3)}
                            </span>
                        </div>
                    </div>

                    <div className="user-info">
                        <h3>Informations de contact</h3>
                        <p><strong>{user?.prenom} {user?.nom}</strong></p>
                        <p>{user?.email}</p>
                        <p>{user?.telephone}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
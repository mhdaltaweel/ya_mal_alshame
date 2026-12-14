import { use } from 'react';
import{useAuth} from '../../context/AuthContext';
import React , { useEffect, useState } from 'react';
import adminService from '../../services/adminService';
import { Link } from 'react-router-dom';
import './GestionProduits.css';
import formatPrix from '../../utils/formatPrix';

const GestionProduits = () =>{

    const {user} = useAuth();
    const [produits , setProduits] = useState([]);
    const [loading , setLoading] = useState(true);
    const [error , setError] = useState(null);
    const [filterCategorie , setFilterCategorie] = useState('');
    const [filterDispo , setFilterDispo] = useState('');

    useEffect(()=>{
        loadProduits();
    },[])

    // loading produit
    const loadProduits = async () => {
        try {
            setError(null);
            setLoading(true);
            const response = await adminService.getAllProduitsAdmin();
            setProduits(response.data || []);
        } catch (error) {
            setError(error.message || 'Erreur de chargement des produits');
        }finally{
            setLoading(false);
        }
    };

    const handleChangeDisponibilite = async (id) => {

        // mettre a jour la liste des produits optimiste
            setProduits(prev => prev.map( p => 
                p.id === id ? { ...p , est_disponible : p.est_disponible ? 0 : 1 } : p
            ));
        
        try {
            await adminService.changeAvailability(id);
        } catch (error) {
            setError(error.message || 'Erreur de changement de disponibilité');
            // en cas d'erreur , remettre la liste des produits au statut initial
            setProduits(prev => prev.map(p =>
                p.id === id ? {...p , est_disponible : p.est_disponible ? 0 : 1} : p
            ));
        }
    };

    // handle delete
    const handleDelete = async (id,nom) =>{
        if(!window.confirm(`Voulez-vous vraiment supprimer ce produit ${nom} ?`)) return;

        try {
            await adminService.deleteProduit(id);
            alert('Produit supprimé');
            loadProduits();
        } catch (error) {
            alert(error.message || 'Erreur de suppression');
        }
    };

    // verifier si une promotion est active
    const isPromoActive = (produit) =>{
        if(!produit.prix_promo) return false;
        const now = new Date();
        const debut = produit.date_debut_promo ? new Date(produit.date_debut_promo) : null;
        const fin = produit.date_fin_promo ? new Date(produit.date_fin_promo) : null;
        if(debut && now < debut) return false;
        if(fin && now > fin) return false;
        return true;
    };

    //filters profuit
    const filteredProduits =  produits.filter( p =>{
        if(filterCategorie && p.categorie_id !== filterCategorie) return false;
        if(filterDispo === 'disponible' && !p.est_disponible) return false;
        if(filterDispo === 'indisponible' && p.est_disponible) return false;
        if(filterDispo ==='promos' && !isPromoActive(p)) return false;
        return true;
    });

    // liste unique des categories
    const categories =  [...new Set(produits.map(p => p.categorie_nom))];

    const pourcentageReduction  = (prix , prix_promo) => {
        if(!prix_promo) return 0;
        return Math.round(((prix - prix_promo) / prix) * 100);
    }

    if(loading) return <div className='admin-loading'>Chargement</div>
    if(error) return <div className='admin-error'>Erreur :{error}</div>



    return(
        <div className='gestion-produits'>
            <div className='page-header'>
                <h1> Gestion des produits</h1>
                <div className='header-actions'>
                    <Link to="/admin/dashboard" className='back-btn'>Retour</Link>
                    {user.role_id === 3 && (
                        <Link to="/admin/produits/nouveau" className='add-btn'>Nouveau Produit</Link>
                    )}
                </div>
            </div>

            {/* filters */}
            <div className='filters-bar'>
                <div className='filter-group'>
                    <label>Categorie :</label>
                    <select value={filterCategorie} onChange={(e) => setFilterCategorie(e.target.value)}>
                        <option value="">Tous</option>
                        {categories.map(cat =>(
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                </div>
                <div className='filter-group'>
                    <label>Disponuibilité :</label>
                    <select value={filterDispo} onChange={(e) => setFilterDispo(e.target.value)}>
                        <option value="">Tous</option>
                        <option value="disponible">Disponible</option>
                        <option value="indisponible">Indisponible</option>
                        <option value="promos">Promos</option>
                    </select>
                </div>
                <div className='filter-count'>
                    {filteredProduits.length} produit(s)
                </div>
            </div>

            {/* table */}
            <table className='produits-table'>
                <thead>
                    <tr>
                        <th>Image</th>
                        <th>Nom</th>
                        <th>Categorie</th>
                        <th>Prix</th>
                        <th>Promo</th>
                        <th>Disponible</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredProduits.length === 0 ?(
                        <tr>
                            <td colSpan={7} className='empty-row'>Aucun produit</td>
                        </tr>
                    ) :(
                        filteredProduits.map( produit =>( 
                            <tr key={produit.id} className={!produit.est_disponible ? 'row-disabled' : ''}>
                                <td>
                                    {produit.image ? (
                                        <img src={produit.image} alt={produit.nom} className='produit-thumb' />
                                    ) :(
                                        <div className='no-image'>--</div>
                                    )}
                                </td>
                                <td><strong>{produit.nom}</strong></td>
                                <td>{produit.categorie_nom}</td>
                                <td>
                                    {isPromoActive(produit) ? (
                                        <div className='prix-promo'>
                                            <span className='prix-barre'>{formatPrix(produit.prix)}</span>
                                            <span className='prix-promo-val'>{formatPrix(produit.prix_promo)}</span>
                                            {produit.pourcentage_reduction ? (
                                                <span className='reduction-badge'>{produit.pourcentage_reduction}%</span>
                                            ) : (
                                                <span className='reduction-badge'>{pourcentageReduction(produit.prix , produit.prix_promo)}%</span>
                                            )}
                                        </div>
                                    ):(
                                        <span>{formatPrix(produit.prix)}</span>
                                    )}
                                </td>
                                <td>
                                    {produit.prix_promo ? (
                                    <div className='promo-col'>
                                        <span className={`promo-status ${isPromoActive(produit) ? 'active' : 'inactive'}`} >
                                            {isPromoActive(produit) ?  'Actif'  : 'inactive'} 
                                        </span>
                                        <span className='promo-date'>
                                            {/* {isPromoActive(produit) ? 'Actif' : 'inactive'}  */}
                                            {produit.date_debut_promo ? 'Du ' + new Date(produit.date_debut_promo).toLocaleDateString() : ''}
                                            {produit.date_fin_promo ? ' jusqu\'au ' + new Date(produit.date_fin_promo).toLocaleDateString() : produit.prix_promo ? 'Permanente' : ''}
                                        </span>
                                    </div>
                                    ):(
                                        <span className='no-promo'>--</span>
                                        
                                    )}
                                    
                                </td>
                                <td>
                                    <button className={`change-btn ${produit.est_disponible ? 'active' :'inactive'}`} onClick={() => handleChangeDisponibilite(produit.id)}>
                                    {produit.est_disponible ? 'Oui' : 'No'}
                                    </button>
                                </td>
                                <td className='actions-cell'>
                                    {user.role_id === 3 && (
                                        <>
                                            <Link to={`/admin/produits/${produit.id}/edit`} className='edit-btn'>
                                            Modifier
                                            </Link>
                                            {/* <button className='delete-btn' onClick={()=> handleDelete(produit.id,produit.nom)}>
                                            Supprimer
                                            </button> */}

                                        </>
                                    )}
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default GestionProduits;
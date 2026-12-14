import React , { useState , useEffect } from 'react';
import adminService  from   "../../services/adminService";
import { Link } from 'react-router-dom';
import './GestionCommandes.css';
import formatPrix from '../../utils/formatPrix';

const GestionCommandes = () => {

    const [commandes , setCommandes] = useState([]);
    const [loading , setLoading] = useState(true);
    const [error , setError] = useState(null);
    const [filters, setFilters] = useState({
        status : '',
        dateFrom : '',
        dateTo : '',
        limit : 50,
        offset:0
    });
    const [pagination , setPagination] = useState({
        total : 0,
        hasNext : false
    });

    useEffect(()=>{
        loadCommandes();
    },[filters]);

    const loadCommandes = async () =>{
        try {
            setLoading(true);
            setError(null);
            const response = await adminService.getAllCommandes(filters);
            setCommandes(response.data.commandes || []);
            setPagination(
                response.data.pagination || {total : 0,hasNext : false}
            );

        } catch (error) {
            setError(error.message || 'Erreur de chargemet des commandes');
        }finally{
            setLoading(false);
        }
    };

    const handleFilterChange = (e) =>{
        const {name , value} = e.target;
        setFilters( prev => ({
            ...prev,
            [name] : value,
            offset : 0 // reset pagination
        }));
    };

    const getStatusBadgeClass = (status) =>{
        switch(status){
            case 'en_attente' : return 'status-pending';
            case 'payee' : return 'status-paid';
            case 'acceptee' : return 'status-accepted';
            case 'en_livraison' : return 'status-delivery';
            case 'annulee' : return 'status-cancelled';
            default : return '';
        }
    };

    const getStatusLabel = (status) => {
        switch(status){
            case 'en_attente' : return 'En Attente';
            case 'payee' : return 'Payee';
            case 'acceptee' : return 'Acceptee';
            case 'en_livraison' : return 'En Livraison';
            case 'annulee' : return 'Annulee';
            default : return status;
        }
    }



    return(

        <div className='gestion-commandes'>
            <div className='page-header'>
                <h1>Gestion commandes</h1>
                <Link to ="/admin/dashboard" className='back-btn'>au Dashboard</Link>
            </div>

            <div className='filters'>
                <div className='filter-group'>
                    <label>Statut:</label>
                    <select name='status' value={filters.status} onChange={handleFilterChange} >
                        <option value="">Tous</option>
                        <option value="en_attente">En Attente</option>
                        <option value="payee">Payee</option>
                        <option value="acceptee">Acceptee</option>
                        <option value="en_livraison">En Livraison</option>
                        <option value="annulee">Annulee</option>
                    </select>
                </div>
                <div className='filter-group'>
                    <label>Du:</label>
                    <input type='date' name='dateFrom' value={filters.dateFrom} onChange={handleFilterChange}/>
                    <label>Au:</label>
                    <input type='date' name='dateTo' value={filters.dateTo} onChange={handleFilterChange}/>
                </div>
            </div>

            {loading && <div className='loading' > Chargement des commandes...</div>}
            {error && <div className='error' > Erreur: {error} </div>}

            {!loading && !error && (
                <>
                    <div className='commandes-count'>
                        Total : {pagination.total} commandes
                    </div>

                    <table className='commandes-table'>
                        <thead>
                            <tr>
                                <th>N Commande</th>
                                <th>Client</th>
                                <th>Date</th>
                                <th>Total</th>
                                <th>Statut</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {commandes.length === 0 ? (
                                <tr>
                                    <td colSpan="6" style={{textAlign:'center' ,padding:'20px'}}>
                                        Aucune commande trouvée
                                    </td>
                                </tr>
                            ):(
                                commandes.map( commande => (
                                    <tr key={commande.id}>
                                        <td>{commande.numero_commande}</td>
                                        <td>{commande.user_name} {commande.user_prenom}</td>
                                        <td>{new Date(commande.date_commande).toLocaleDateString()}</td>
                                        <td>{formatPrix(commande.total_prix)}</td>
                                        <td>
                                            <span className={`status-badge ${getStatusBadgeClass(commande.status)}`}>
                                                {getStatusLabel(commande.status)}
                                            </span>
                                        </td>
                                        <td>
                                            <Link to={`/admin/commandes/${commande.id}`}
                                            className='view-btn'>
                                                Détails
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                    
                    {pagination.hasNext && (
                        <div className='pagination'>
                            <button onClick={() => setFilters( prev =>({...prev , offset : prev.offset +50}))} className='load-more-btn' >
                                Charger plus
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};
export default GestionCommandes;
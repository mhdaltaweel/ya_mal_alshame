import roleHelper from "../../utils/roleHelper";
import adminService  from   "../../services/adminService";
import React, { useState, useEffect } from 'react';
import { useAuth }  from "../../context/AuthContext";
import { Link } from "react-router-dom";
import './AdminDashboard.css';
import formatPrix from '../../utils/formatPrix';




const AdminDashboard = () =>{
    const {user} = useAuth();
    const [stats , setStats] = useState(null);
    const [loading , setLoading] = useState(true);
    const [error , setError] = useState(null);

    useEffect(() =>{
        // fonction pour charger les stats un seule fois au montage
        loadinStats();
    },[])

    const loadinStats = async() =>{
        try {
            const response = await adminService.getDashboardStats();
            setStats(response.data);
        } catch (error) {
            setError(error.message || 'Erreur lors du chargement des statistiques');
        }finally{
            setLoading(false);
        }
    };

    if(loading) return <div className="admin-loading" >Chargement... </div>;
    if(error) return <div className="admin-error" >{error}</div>;

    return(
        <div className="admin-dashboard">
            <div className="admin-header">
                <h1>Tableau de bord Amin</h1>
                <p>bienvenue {user.prenom} {user.nom} ({roleHelper.getRoleName(user.role_id)})</p>
            </div>

            <div className="stats-grid">
                <div className="stats-card">
                    <h3>En attente</h3>
                    <p className="stats-number">{parseFloat(stats?.en_attente || 0)}</p>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stats-card">
                    <h3>Payee</h3>
                    <p className="stats-number">{parseFloat(stats?.payee || 0)}</p>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stats-card">
                    <h3>Acceptee</h3>
                    <p className="stats-number">{parseFloat(stats?.acceptee || 0)}</p>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stats-card">
                    <h3>En_livraison</h3>
                    <p className="stats-number">{parseFloat(stats?.en_livraison || 0)}</p>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stats-card">
                    <h3>Annulee</h3>
                    <p className="stats-number">{parseFloat(stats?.annulee || 0)}</p>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stats-card">
                    <h3>Revenu Total</h3>
                    <p className="stats-number">{formatPrix(stats?.revenu_total || 0)}</p>
                </div>
            </div>
            
            <div className="admin-actions">
                <Link to="/admin/commandes" className="admin-btn">
                    Gérer les Commandes
                </Link>
                {user.role_id === 3 && (
                    <>
                        <Link to="/admin/produits" className="admin-btn">
                            Gérer les Produits
                        </Link>
                        <Link to="/admin/rapports" className="admin-btn">
                            Rapports
                        </Link>
                        <Link to="/admin/clients" className="admin-btn">
                            Clients
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
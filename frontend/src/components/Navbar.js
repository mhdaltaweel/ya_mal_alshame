import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePanier } from '../context/PanierContext';
import roleHelper from '../utils/roleHelper';
import NotificationBell from './admin/NotificationBell';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { panier } = usePanier();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          🍽️ Restaurant
        </Link>

        <ul className="navbar-menu">
          <li className="navbar-item">
            <Link to="/" className="navbar-link">Accueil</Link>
          </li>
          <li className="navbar-item">
            <Link to="/menu" className="navbar-link">Menu</Link>
          </li>

          {isAuthenticated ? (
            <>
              {/* Liens Client */}
              {roleHelper.isClient(user) && (
                <>
                  <li className="navbar-item">
                    <Link to="/panier" className="navbar-link panier-link">
                      🛒 Panier
                      {panier.totaux.nombre_items > 0 && (
                        <span className="panier-badge">
                          {panier.totaux.nombre_items}
                        </span>
                      )}
                    </Link>
                  </li>
                  <li className="navbar-item">
                    <Link to="/commandes" className="navbar-link">Mes Commandes</Link>
                  </li>
                </>
              )}

              {/* Liens Admin / SuperAdmin */}
              {roleHelper.isAdmin(user) && (
                <>
                  <li className="navbar-item">
                    <Link to="/admin/dashboard" className="navbar-link">Dashboard</Link>
                  </li>
                  <li className="navbar-item">
                    <Link to="/admin/commandes" className="navbar-link">Commandes</Link>
                  </li>
                  <li className="navbar-item">
                    <Link to="/admin/produits" className="navbar-link">Produits</Link>
                  </li>
                  <li className="navbar-item">
                    <NotificationBell />
                  </li>
                </>
              )}
              {roleHelper.isSuperAdmin(user) && (
                <>
                  <li className="navbar-item">
                    <Link to="/admin/rapports" className="navbar-link">Rapport</Link>
                  </li>
                  <li className="navbar-item">
                    <Link to="/admin/clients" className="navbar-link">Clients</Link>
                  </li>
                </>
              )}

              <li className="navbar-item">
                <span className="navbar-user">
                  {user?.prenom}
                  <span className="navbar-role">{roleHelper.getRoleName(user?.role_id)}</span>
                </span>
              </li>
              <li className="navbar-item">
                <button onClick={handleLogout} className="navbar-button logout">
                  Déconnexion
                </button>
              </li>
            </>
          ) : (
            <>
              <li className="navbar-item">
                <Link to="/login" className="navbar-button login">
                  Connexion
                </Link>
              </li>
              <li className="navbar-item">
                <Link to="/register" className="navbar-button register">
                  Inscription
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
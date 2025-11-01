import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePanier } from '../context/PanierContext';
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
              <li className="navbar-item">
                <span className="navbar-user">Bonjour, {user?.prenom}</span>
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
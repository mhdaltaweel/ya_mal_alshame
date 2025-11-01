import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home = () =>{
    const {isAuthenticated , user} = useAuth();

    return(
<div className="home">
        <section className="hero">
        <div className="hero-content">
            <h1 className="hero-title">
            Bienvenue au Restaurant en Ligne
            </h1>
            <p className="hero-subtitle">
            Découvrez nos délicieux plats et passez commande en quelques clics
            </p>

            {isAuthenticated ? (
            <div className="hero-actions">
                <h2>Bonjour {user?.prenom} {user?.nom} ! 👋</h2>
                <p>Prêt à commander vos plats préférés ?</p>
                <Link to="/menu"  className="btn btn-primary">
                Voir le menu
            </Link>
            </div>
            ) : (
            <div className="hero-actions">
                <Link to="/register" className="btn btn-primary">
                Commencer
                </Link>
                <Link to="/login" className="btn btn-secondary">
                Se connecter
                </Link>
            </div>
            )}
        </div>
        </section>

        <section className="features">
        <div className="features-container">
            <div className="feature-card">
            <div className="feature-icon">🌯</div>
            <h3>Menu Varié</h3>
            <p>Une grande sélection de plats délicieux pour tous les goûts</p>
        </div>

        <div className="feature-card">
            <div className="feature-icon">🚀</div>
            <h3>Livraison Rapide</h3>
            <p>Recevez vos commandes chaudes et fraîches à votre porte</p>
        </div>

        <div className="feature-card">
            <div className="feature-icon">💳</div>
            <h3>Paiement Sécurisé</h3>
            <p>Paiements en ligne sécurisés et multiples options disponibles</p>
        </div>
        </div>
    </section>
    </div>
    );

};

export default Home;
import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3 className="footer-logo">🍽️ Yamal AlShame</h3>
          <p className="footer-description">
            Découvrez les meilleures saveurs de la cuisine traditionnelle
          </p>
        </div>

        <div className="footer-section">
          <h4>Navigation</h4>
          <ul className="footer-links">
            <li><Link to="/">Accueil</Link></li>
            <li><Link to="/menu">Menu</Link></li>
            <li><Link to="/">À propos</Link></li>
            <li><Link to="/">Contact</Link></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Informations</h4>
          <ul className="footer-links">
            <li><a href="#!">Conditions d'utilisation</a></li>
            <li><a href="#!">Politique de confidentialité</a></li>
            <li><a href="#!">Mentions légales</a></li>
            <li><a href="#!">FAQ</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Contact</h4>
          <p className="footer-contact">
            📞 +216 XX XXX XXX
          </p>
          <p className="footer-contact">
            📧 info@yamalshame.tn
          </p>
          <div className="footer-socials">
            <a href="www.google.com" className="social-link">Facebook</a>
            <a href="#!" className="social-link">Instagram</a>
            <a href="#!" className="social-link">Twitter</a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; {currentYear} Yamal AlShame. Tous droits réservés.</p>
      </div>
    </footer>
  );
};

export default Footer;
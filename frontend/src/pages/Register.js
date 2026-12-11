import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

const Register = ()=>{
    const [formData , setFromDate] = useState({
        nom : '',
        prenom : '',
        email : '',
        telephone : '',
        password : '',
        confirmPassword : ''
    });

    const [error , setError] = useState('');
    const [loading , setLoading] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();

    // les champes de forme
    const handleChange = (e)=>{
        setFromDate({
            ...formData,    // Copie tous les champs existants
            [e.target.name] : e.target.value  //  [e.target.name]: e.target.value  ← Met à jour "nom" = "J" exemple
        });                                   //  Une seule fonction pour TOUS les champs 
        setError('');                         // Si l'input a name="email" [e.target.name]: e.target.value Devient : email: "jean@example.com"
    };

    // le boutton
    const handleSubmit = async (e) =>{
        e.preventDefault();     // Empêche le comportement par défaut
        setError('');

        // validation   
        if(formData.password !== formData.confirmPassword){
            setError('le mot de password ne correspondent pas');
            return;
        }

        if(formData.password.length < 8){
            setError('le mot de pass doit contenir au moins 8 caracteres');
            return;
        }

        setLoading(true);

        // cree objet userData sans confirmPassword
        const{confirmPassword , ...userData} =  formData;

        const result = await register(userData);
        setLoading(false);
        
        if(result.success){
            navigate('/');
        }else{
            setError(result.message);
        }

    };


    return (
    <div className="auth-container">
        <div className="auth-card">
            <h2 className="auth-title">Créer un compte</h2>
            <p className="auth-subtitle">Rejoignez-nous pour commander en ligne</p>

            {error && <div className="error-message">{error}</div>} 

        <form onSubmit={handleSubmit} className="auth-form">
        <div className="form-row">
            <div className="form-group">
              <label htmlFor="nom">Nom *</label>
            <input
                type="text"
                id="nom"
                name="nom"
                value={formData.nom}
                onChange={handleChange}
                required
                placeholder="Votre nom"
                
            />
            </div>
            <div className="form-group">
            <label htmlFor="prenom">Prénom *</label>
            <input
                type="text"
                id="prenom"
                name="prenom"
                value={formData.prenom}
                onChange={handleChange}
                required
                placeholder="Votre prénom"
            />
            </div>
            
        </div>
        

        <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            placeholder="votre@email.com"
            />
        </div>

        <div className="form-group">
            <label htmlFor="telephone">Téléphone *</label>
            <input
            type="tel"
            id="telephone"
            name="telephone"
            value={formData.telephone}
            onChange={handleChange}
            required
            placeholder="06 12 34 56 78"
            />
        </div>

        <div className="form-group">
            <label htmlFor="password">Mot de passe *</label>
            <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            placeholder="Minimum 8 caractères"
            />
        </div>

        <div className="form-group">
            <label htmlFor="confirmPassword">Confirmer le mot de passe *</label>
            <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            placeholder="Confirmer votre mot de passe"
            />
        </div>

        <button 
            type="submit" 
            className="btn btn-primary btn-full"
            disabled={loading}
        >
            {loading ? 'Inscription...' : 'S\'inscrire'}
            </button>
        </form>

        <p className="auth-footer">
            Vous avez déjà un compte ?{' '}
            <Link to="/login" className="auth-link">Se connecter</Link>
        </p>
    </div>
    </div>
    );

};
export default Register;
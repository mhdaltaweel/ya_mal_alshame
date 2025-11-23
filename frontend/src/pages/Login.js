import React, {  useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import './Auth.css';

const Login = () =>{
    const [formData , setFromDate] = useState({
        email:'',
        password:''
    });

    const [error , setError] = useState('');
    const [loading , setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();


    const handleChange = (e) =>{
        setFromDate({
            ...formData,
            [e.target.name] : e.target.value
        });
        setError('');
    };

    const handleSubmit = async (e) =>{
        e.preventDefault();
        setError('');
        setLoading(true);

        const result = await login(formData.email , formData.password);

        setLoading(false);

        if(result.success){
            navigate('/');
        }else{
            setError(result.message);
        }
    };

    return(
        <div className="auth-container">
        <div className="auth-card">
            <h2 className="auth-title">se connecter</h2>
            <p className="auth-subtitle">se connecter pour commander en ligne</p>

            {error && <div className="error-message">{error}</div>} 

        <form onSubmit={handleSubmit} className="auth-form">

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
            <label htmlFor="password">Mot de passe *</label>
            <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            placeholder="password"
            />
        </div>

        
        <button 
            type="submit" 
            className="btn btn-primary btn-full"
            disabled={loading}
        >
            {loading ? 'connecter...' : 'se connecter'}
            </button>
        </form>

        <p className="auth-footer">
            Vous n'avez pas déjà un compte ?{' '}
            <Link to="/register" className="auth-link">Se registre</Link>
        </p>

        <p className="auth-footer">
            mot de passe oublié ? {' '}
        <Link to="/forgot-password" className="auth-link">
            mot de passe oublié
        </Link>
        </p>
    </div>
    </div>
    );


};

export default Login;
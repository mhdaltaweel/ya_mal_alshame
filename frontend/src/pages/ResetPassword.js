import React, { useEffect, useState } from 'react';
import { Link , useNavigate , useSearchParams } from 'react-router-dom';
import authService from '../services/authService';
import './Auth.css'

const ResetPassword  =  () =>{

    const [error , setError] = useState('');
    const [success , setSuccess] = useState(false);
    const [formData , setFormData] = useState({
        password:'',
        confirmPassword:''
    });
    const [loading , setLoading] = useState(false);
    const [tokenValid , setTokenValid] = useState(true);
    const navigate = useNavigate();     // pour rediriger vers une autre page

    // chercher le token dans l'url
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');

    useEffect(()=>{
        // verifier le token
        if(!token){
            setError('Token invalide ou manquant');
            setTokenValid(false);
        }
    },[token]);


    const handleChange = (e) =>{
        setFormData({
            ...formData,
            [e.target.name] :e.target.value
        });
        setError('');
    }

    

    // verifier les donnes du formulaire
    const validateForm = () =>{
        if(!formData.password || !formData.confirmPassword){
            setError('Tous les champs sont obligatoires');
            return false;
        }

        if(formData.password.length < 8 ){
            setError('Le mot de passe doit contenir au moins 8 caractères');
            return false;
        }

        if(formData.password !== formData.confirmPassword){
            setError('Les mot de passse ne correspondent pas');
            return false;
        }
        return true;
    };

    const handleSubmit = async(e)=>{
        e.preventDefault();

        // reset 
        setError('');
        

        //valide le formulaire 
        if(!validateForm()){
            return;
        }
        setLoading(true);

        try {
            // appel api
            const result = await authService.resetPassword(token ,formData.password);
            
            if(result.success){
                setSuccess(true);
                setFormData({
                    password:'',
                    confirmPassword:''
                });
                setError('');
                // rediger vers login 
                setTimeout(()=>{
                    navigate('/login');
                },2000);
            }else{
                setError(result.message || 'Une erreur est survenue');
            }

        } catch (error) {
            setError(error.response?.data?.message || 'Erreur serveur');
        }finally{
            setLoading(false);
        }
    }

    if(!tokenValid){
        return(
            <div className="auth-container">
                <div className='auth-card'>
                    <h2 className='auth-title'> Lien invalide </h2>
                    <div className='error-message'>
                        Le lien de réinitialisation du mot de passe est invalide ou expiré .
                    </div>
                    <p className='auth-footer'>
                        <Link to ='/forgot-password' className='auth-link'>
                            Dommande à nouveau un lien de réinitialisation
                        </Link>
                    </p>
                </div>
            </div>
        );
    };

    return (
        <div className='auth-container'>
            <div className='auth-card'>
                <h2 className='auth-title'> Rinitialiser un mot de passe </h2>
                <p className='auth-subtitle'>
                    cree un nouveau mot de passe pour votre compte
                </p>
                {error && <div className='error-message'>{error} </div>}

                {success && (
                    <div className='success-message'>
                        mot de passe reinitialiser avec success
                        <br/>
                        vous serez rediriger vers la connexion
                    </div>
                )}

                {!success && (
                    <form onSubmit={handleSubmit} className='auth-form'>
                        <div className='form-group'>
                            <label htmlFor="password">Nouveau mot de passe*</label>
                            <input 
                                type="password"
                                id = "password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                placeholder="Au moins 8 caractères"
                                disabled={loading}
                            />
                        </div>
                        <div className='form-group'>
                            <label htmlFor="confirmPassword">Nouveau mot de passe*</label>
                            <input 
                                type="password"
                                id = "confirmPassword"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                                placeholder="Au moins 8 caractères"
                                disabled={loading}
                            />
                        </div>

                        <button 
                            type="submit"
                            disabled={loading}
                            className='btn btn-primary btn-full'
                        >
                            {loading ? 'chargement ...' : 'Rinitialiser le mot de passe'}
                        </button>
                        
                    </form>
                )}
                <p className='auth-footer'>
                    Vous vous souvenez de votre mot de passe ? {' '}
                    <Link to ='/login' className='auth-link'>Se connecter</Link>
                </p>
            </div>
            
        </div>
    );

};

export default ResetPassword;
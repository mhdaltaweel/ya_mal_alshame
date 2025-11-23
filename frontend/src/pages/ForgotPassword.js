import React, { useState } from 'react';
import { Link , useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import './Auth.css'

const ForgotPassword = () => {

    const [email , setEmail] = useState('');
    const [loading , setLoading] = useState(false);
    const [error , setError] =useState('');
    const [success , setSuccess] = useState(false);
    const navigate = useNavigate();

    // handle change
    const handleChange = (e) =>{
        setEmail(e.target.value);
        setError('');
    }

    const handleSubmit = async (e) =>{
        e.preventDefault();

        // reset 
        setError('');
        setLoading(true);

        try {
            
            // appel api 
            const result = await authService.forgotPassword(email);

            if(result.success){
                setSuccess(true);
                setError('');

                // rediger vers login apres 3s
                setTimeout(()=>{
                    navigate('/login');
                },3000);
            }else{
                setError(result.message || 'une erreur est survenue');
            }
        } catch (error) {
            setError(error.response?.data?.message || 'Erreur serveur');
        } finally{
            setLoading(false);
        }
    }

    return(
        <div className='auth-container'>
            <div className='auth-card'>
                <h2 className='auth-title'>Mot de passe oublié ?</h2>
                <p className='auth-subtitle'>
                    Entrez votre email pour recvoir un lien de réinitialisation
                </p>
                {error && <div className='error-message' > {error} </div>}

                {success && ( 
                    <div className='success-message' > 
                    email envoyé
                    <br/>
                    vous serez redirigé vers le page de connexion ...
                    </div>
                    ) }

                { !success && (
                    <form onSubmit={handleSubmit}  className='auth-form'>
                        <div className='form-group'>
                            <label htmlFor='email'>Email *</label>
                            <input 
                                type='email' 
                                id='email'
                                value={email}
                                onChange = {handleChange}
                                placeholder='votre@email.com'
                                disabled ={loading}
                            />
                        </div>
                        <button 
                            type='submit'
                            className='btn btn-primary btn-full'
                            disabled={loading}
                        >
                            {loading ? 'Envoi en cours...' : 'Envoyer le lien'}
                        </button>
                    </form>
                    
                )}
                <p className='auth-footer'>
                    vous vous souvenez votre mot de passe ? {' '}
                    <Link to='/login' className='auth-link'>Se connecté</Link>
                </p>
            </div>
        </div>
        
    );

};

export default ForgotPassword;
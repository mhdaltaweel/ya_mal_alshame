import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import adminService from '../../services/adminService';
import './FormProduit.css';

const CreateProduit = () => {
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        nom: '',
        description: '',
        prix: '',
        image: '',
        categorie_id: ''
    });
    const [error, setError] = useState(null);

    useEffect(() => {
        loadCategories();
    }, []);

    const loadCategories = async () => {
        try {
            const response = await adminService.getCategories();
            setCategories(response.data || []);
        } catch (err) {
            console.error('Erreur chargement catégories:', err);
        }
    };

    const handleChange = (e)=>{
        const {name , value} = e.target;
        setForm(prev => ({
            ...prev , [name] : value
        }));
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (!form.nom || !form.prix || !form.categorie_id) {
            setError('Nom, prix et catégorie sont obligatoires');
            return;
        }

        if (parseFloat(form.prix) <= 0) {
            setError('Le prix doit être supérieur à 0');
            return;
        }

        try {
            setLoading(true);
            await adminService.createProduit({
                ...form,
                prix: parseFloat(form.prix),
                categorie_id: parseInt(form.categorie_id)
            });
            alert('Produit créé avec succès!');
            navigate('/admin/produits');
        } catch (err) {
            setError(err.message || 'Erreur lors de la création');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="form-produit">
            <div className="form-header">
                <h1>Nouveau Produit</h1>
                <Link to="/admin/produits" className="back-btn">Retour</Link>
            </div>

            {error && <div className="form-error">{error}</div>}

            <form onSubmit={handleSubmit} className="produit-form">
                <div className="form-group">
                    <label>Nom du produit *</label>
                    <input 
                        type="text"
                        name="nom"
                        value={form.nom}
                        onChange={handleChange}
                        placeholder="Ex: Shawarma Poulet"
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Description</label>
                    <textarea 
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        placeholder="Description du produit..."
                        rows="4"
                    />
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Prix (KD) *</label>
                        <input 
                            type="number"
                            name="prix"
                            value={form.prix}
                            onChange={handleChange}
                            placeholder="0.00"
                            step="0.01"
                            min="0.01"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Catégorie *</label>
                        <select 
                            name="categorie_id" 
                            value={form.categorie_id} 
                            onChange={handleChange}
                            required
                        >
                            <option value="">Sélectionner...</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.nom}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="form-group">
                    <label>URL de l'image</label>
                    <input 
                        type="text"
                        name="image"
                        value={form.image}
                        onChange={handleChange}
                        placeholder="https://exemple.com/image.jpg"
                    />
                    {form.image && (
                        <img src={form.image} alt="Aperçu" className="image-preview" />
                    )}
                </div>
                

                <button type="submit" className="submit-btn" disabled={loading}>
                    {loading ? 'Création...' : 'Créer le Produit'}
                </button>
            </form>
        </div>
    );
};

export default CreateProduit;

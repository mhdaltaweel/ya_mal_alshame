import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import adminService from '../../services/adminService';
import './FormProduit.css';

const EditProduit = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [form, setForm] = useState({
        nom: '',
        description: '',
        prix: '',
        image: '',
        categorie_id: ''
    });
    // Promotion
    const [promo, setPromo] = useState({
        prix_promo: '',
        pourcentage_reduction: '',
        date_debut_promo: '',
        date_fin_promo: ''
    });
    const [hasPromo, setHasPromo] = useState(false);

    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        try {
            setLoading(true);
            const [produitRes, catRes] = await Promise.all([
                adminService.getProduitDetailsAdmin(id),
                adminService.getCategories()
            ]);

            const p = produitRes.data;
            setForm({
                nom: p.nom || '',
                description: p.description || '',
                prix: p.prix || '',
                image: p.image || '',
                categorie_id: p.categorie_id || ''
            });

            if (p.prix_promo) {
                setHasPromo(true);
                setPromo({
                    prix_promo: p.prix_promo || '',
                    pourcentage_reduction: p.pourcentage_reduction || '',
                    date_debut_promo: p.date_debut_promo ? p.date_debut_promo.slice(0, 16) : '',
                    date_fin_promo: p.date_fin_promo ? p.date_fin_promo.slice(0, 16) : ''
                });
            }

            setCategories(catRes.data || []);
        } catch (err) {
            setError(err.message || 'Erreur de chargement');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handlePromoChange = (e) => {
        const { name, value } = e.target;
        setPromo(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        try {
            setSaving(true);
            await adminService.updateProduit(id, {
                ...form,
                prix: parseFloat(form.prix),
                categorie_id: parseInt(form.categorie_id)
            });
            alert('Produit modifié avec succès!');
            navigate('/admin/produits');
        } catch (err) {
            setError(err.message || 'Erreur lors de la modification');
        } finally {
            setSaving(false);
        }
    };

    const handleSetPromo = async () => {
        setError(null);
        if (!promo.prix_promo && !promo.pourcentage_reduction) {
            setError('Fournir un prix promo ou un pourcentage de réduction');
            return;
        }

        try {
            setSaving(true);
            await adminService.setPromotion(id, {
                prix_promo: promo.prix_promo ? parseFloat(promo.prix_promo) : null,
                pourcentage_reduction: promo.pourcentage_reduction ? parseFloat(promo.pourcentage_reduction) : null,
                date_debut_promo: promo.date_debut_promo || null,
                date_fin_promo: promo.date_fin_promo || null
            });
            alert('Promotion définie!');
            setHasPromo(true);
            loadData();
        } catch (err) {
            setError(err.message || 'Erreur promotion');
        } finally {
            setSaving(false);
        }
    };


    const handleRemovePromo = async () => {
        if (!window.confirm('Retirer la promotion de ce produit?')) return;

        try {
            setSaving(true);
            await adminService.removePromotion(id);
            setHasPromo(false);
            setPromo({ prix_promo: '', pourcentage_reduction: '', date_debut_promo: '', date_fin_promo: '' });
            alert('Promotion retirée!');
        } catch (err) {
            setError(err.message || 'Erreur retrait promotion');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="admin-loading">Chargement...</div>;

    return (
        <div className="form-produit">
            <div className="form-header">
                <h1>Modifier Produit</h1>
                <Link to="/admin/produits" className="back-btn">Retour</Link>
            </div>

            {error && <div className="form-error">{error}</div>}

            {/* Formulaire principal */}
            <form onSubmit={handleSubmit} className="produit-form">
                <div className="form-group">
                    <label>Nom du produit *</label>
                    <input 
                        type="text" name="nom" value={form.nom}
                        onChange={handleChange} required
                    />
                </div>

                <div className="form-group">
                    <label>Description</label>
                    <textarea 
                        name="description" value={form.description}
                        onChange={handleChange} rows="4"
                    />
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Prix (KD) *</label>
                        <input 
                            type="number" name="prix" value={form.prix}
                            onChange={handleChange} step="0.01" min="0.01" required
                        />
                    </div>
                    <div className="form-group">
                        <label>Catégorie *</label>
                        <select name="categorie_id" value={form.categorie_id} onChange={handleChange} required>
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
                        type="text" name="image" value={form.image}
                        onChange={handleChange} placeholder="https://exemple.com/image.jpg"
                    />
                    {form.image && <img src={form.image} alt="Aperçu" className="image-preview" />}
                </div>
                

                <button type="submit" className="submit-btn" disabled={saving}>
                    {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
                </button>
            </form>

            {/* Section Promotion */}
            <div className="promo-section">
                <h2>Gestion de la Promotion</h2>

                <div className="promo-form">
                    <div className="form-row">
                        <div className="form-group">
                            <label>Prix Promo (KD)</label>
                            <input 
                                type="number" name="prix_promo" value={promo.prix_promo}
                                onChange={handlePromoChange} step="0.01" min="0.01"
                                placeholder="Laisser vide pour calculer auto"
                            />
                        </div>
                        <div className="form-group">
                            <label>Ou Réduction (%)</label>
                            <input 
                                type="number" name="pourcentage_reduction" value={promo.pourcentage_reduction}
                                onChange={handlePromoChange} step="0.5" min="1" max="99"
                                placeholder="Ex: 20"
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Date Début</label>
                            <input 
                                type="date" name="date_debut_promo" 
                                value={promo.date_debut_promo} onChange={handlePromoChange}
                            />
                        </div>
                        <div className="form-group">
                            <label>Date Fin</label>
                            <input 
                                type="date" name="date_fin_promo" 
                                value={promo.date_fin_promo} onChange={handlePromoChange}
                            />
                        </div>
                    </div>

                    <div className="promo-actions">
                        <button 
                            type="button" onClick={handleSetPromo} 
                            className="promo-btn set" disabled={saving}
                        >
                            {hasPromo ? 'Modifier la Promotion' : 'Activer la Promotion'}
                        </button>
                        {hasPromo && (
                            <button 
                                type="button" onClick={handleRemovePromo} 
                                className="promo-btn remove" disabled={saving}
                            >
                                Retirer la Promotion
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EditProduit;

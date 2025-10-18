import './Menu.css';
import React, { useEffect, useState } from 'react';
import ProduitCard from '../components/ProduitCard';
import CategoryFilter from '../components/CategoryFilter';
import menuService from '../services/menuService';

const Menu = () => {
    const [categories , setCategories] = useState([]);
    const [produits , setProduits] = useState([]);
    const [selectedCategory , setSelectedCategory] = useState(null);
    const [loading , setLoading] = useState(true);
    const [error , setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    // cherger les catégories au montage
    useEffect(() =>{
        loadingCategories(); // fonction en base
    },[]);

    //charger les produits avec filltre de catégorie
    useEffect(()=>{
        loadingProduits(); // fonction en base
    },[selectedCategory]);

    // loading categorie
    const loadingCategories = async () => {
        try {
            const data = await menuService.getCategories();
            setCategories(data);
        } catch (error) {
            console.error('erreur lors du chargment des catégories',error);
            setError('impossible de charger les catégories');
        }
    };

    // loading produit 
    const loadingProduits = async () =>{
        try {
            const data = await menuService.getProduit(selectedCategory);
            setProduits(data);
            setLoading(false);
        } catch (error) {
            console.error('erreur lors du chargment des produits',error);
            setError('impossible de charger les produits');
            setLoading(false);
            
        }
    };

    // pour la forum
    const handleSearch = async (e) =>{
        e.preventDefault();
        if(searchTerm.trim() === ''){
            loadingProduits();
            return;
        }

        try {
            setLoading(true);
            const data = await menuService.searchProduits(searchTerm);
            setProduits(data);
            setSelectedCategory(null);
            setLoading(false);
        } catch (error) {
            console.error('erreur lors de la recherche',error);
            setError('erreur lors de la recherche');
            setLoading(false);
        }
    };

    // pour la forum
    const handleCategorySelect = (categorieId) =>{
        setSelectedCategory(categorieId);
        setLoading(true);
    };

    return(
        <div className="menu-page">
        <div className="menu-header">
        <div className="menu-header-content">
            <h1 className="menu-title">Notre Menu</h1>
            <p className="menu-subtitle">
                Découvrez nos délicieux produits du restaurant Ya Mal Al Sham
            </p>

            <form onSubmit={handleSearch} className="search-form">
            <input
                type="text"
                placeholder="Rechercher un produit..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
            />
            <button type="submit" className="search-btn">
                🔍 Rechercher
            </button>
            </form>
        </div>
        </div>

        <div className="menu-container">
        {error && <div className="error-message">{error}</div>}

        {categories.length > 0 && (
            <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={handleCategorySelect}
            />
        )}

        {loading ? (
            <div className="loading">
            <div className="spinner"></div>
                <p>Chargement des porduits...</p>
            </div>
        ) : produits.length === 0 ? (
            <div className="no-results">
                <p>Aucun produit trouvé</p>
            </div>
        ) : (
            <>
            <div className="produits-count">
                {produits.length} produit{produits.length > 1 ? 's' : ''} disponible{produits.length > 1 ? 's' : ''}
            </div>
            <div className="produits-grid">
                {produits.map((produit) => (
                    <ProduitCard key={produit.id} produit={produit} />
                ))}
            </div>
            </>
        )}
        </div>
    </div>
    );
};

export default Menu;
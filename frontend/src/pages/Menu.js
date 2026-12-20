import './Menu.css';
import React, { useEffect, useState } from 'react';
import ProduitCard from '../components/ProduitCard';
import CategoryFilter from '../components/CategoryFilter';
import menuService from '../services/menuService';

// pour comparer sans accents, majuscules ni apostrophes :
// « entrees » trouve « Entrées », « bœuf » trouve « boeuf »
const normaliser = (texte) =>
    texte
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/œ/g, 'oe')
        .replace(/[’']/g, ' ');

const Menu = () => {
    const [categories , setCategories] = useState([]);
    const [produits , setProduits] = useState([]); // tout le menu
    const [selectedCategory , setSelectedCategory] = useState(null);
    const [loading , setLoading] = useState(true);
    const [error , setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    // charger les catégories et tout le menu au montage :
    // les catégories et la recherche filtrent ensuite sans rappeler le serveur
    useEffect(() =>{
        loadingCategories(); // fonction en base
        loadingProduits(); // fonction en base
    },[]);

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
            const data = await menuService.getProduit();
            setProduits(data);
            setLoading(false);
        } catch (error) {
            console.error('erreur lors du chargment des produits',error);
            setError('impossible de charger les produits');
            setLoading(false);
            
        }
    };

    // recherche en direct, à chaque lettre, dans tout le menu
    const handleSearch = (e) =>{
        setSearchTerm(e.target.value);
        setSelectedCategory(null);
    };

    // touche Entrée : ne pas recharger la page, et fermer le clavier du téléphone
    const handleSubmit = (e) =>{
        e.preventDefault();
        document.activeElement.blur();
    };

    // choisir une catégorie efface la recherche
    const handleCategorySelect = (categorieId) =>{
        setSelectedCategory(categorieId);
        setSearchTerm('');
    };

    // produits affichés : chaque mot cherché doit être dans le nom, la catégorie ou la description
    const categorie = categories.find((c) => c.id === selectedCategory);
    const mots = normaliser(searchTerm).split(/\s+/).filter(Boolean);
    const produitsAffiches = produits.filter((p) => {
        if(categorie && p.categorie_nom !== categorie.nom) return false;
        const texte = normaliser(`${p.nom} ${p.categorie_nom} ${p.description || ''}`);
        return mots.every((mot) => texte.includes(mot));
    });

    return(
        <div className="menu-page">
        <div className="menu-header">
        <div className="menu-header-content">
            <h1 className="menu-title">Notre Menu</h1>
            <p className="menu-subtitle">
                Découvrez nos délicieux produits du restaurant Ya Mal Al Sham
            </p>

            <form onSubmit={handleSubmit} className="search-form">
            <input
                type="search"
                enterKeyHint="search"
                placeholder="🔍 Rechercher un produit..."
                aria-label="Rechercher un produit"
                value={searchTerm}
                onChange={handleSearch}
                className="search-input"
            />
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
        ) : (
            <>
            <div aria-live="polite">
            {produitsAffiches.length === 0 ? (
                <div className="no-results">
                    <p>Aucun produit trouvé{searchTerm.trim() && ` pour « ${searchTerm.trim()} »`}</p>
                </div>
            ) : (
                <div className="produits-count">
                    {produitsAffiches.length} produit{produitsAffiches.length > 1 ? 's' : ''} disponible{produitsAffiches.length > 1 ? 's' : ''}
                </div>
            )}
            </div>
            <div className="produits-grid">
                {produitsAffiches.map((produit) => (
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
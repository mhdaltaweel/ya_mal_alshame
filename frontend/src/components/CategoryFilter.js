import React from 'react';
import './CategoryFilter.css';

const CategoryFilter = ({ categories, selectedCategory, onSelectCategory }) => {
    return (
    <div className="category-filter">
        <button
        className={`category-btn ${selectedCategory === null ? 'active' : ''}`}
        onClick={() => onSelectCategory(null)}
        >
        <span className="category-icon">🍽️</span>
        <span className="category-name">Tout</span>
        <div className="category-count">
            {categories.reduce((sum, cat) => sum + cat.nombre_produit, 0)}
        </div>
        </button>

        {categories.map((category) => (
        <button
            key={category.id}
            className={`category-btn ${selectedCategory === category.id ? 'active' : ''} `}
            onClick={() => onSelectCategory(category.id)}
            
        >
            <span className="category-icon">{category.icone}</span>
            <span className="category-name">{category.nom}</span>
            <span className="category-count">{category.nombre_produit}</span>
            
        </button>
        ))}
    </div>
    );
};

export default CategoryFilter;
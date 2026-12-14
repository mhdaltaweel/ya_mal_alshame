import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import adminService from '../../services/adminService';
import './GestionClients.css';
import formatPrix from '../../utils/formatPrix';

const GestionClients = () => {
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [pagination, setPagination] = useState({ total: 0, hasMore: false });
    const [offset, setOffset] = useState(0);
    const LIMIT = 50;

    useEffect(() => {
        loadClients();
    }, [search, offset]);

    const loadClients = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await adminService.getAllClients(LIMIT, offset, search);
            setClients(response.data.clients || []);
            setPagination(response.data.pagination || { total: 0, hasMore: false });
        } catch (err) {
            setError(err.message || 'Erreur de chargement');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setOffset(0);
        setSearch(searchInput);
    };

    const handleClearSearch = () => {
        setSearchInput('');
        setSearch('');
        setOffset(0);
    };

    return (
        <div className="gestion-clients">
            <div className="page-header">
                <h1>Gestion des Clients</h1>
                <Link to="/admin/dashboard" className="back-btn">Retour</Link>
            </div>

            {/* Recherche */}
            <form className="search-bar" onSubmit={handleSearch}>
                <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Rechercher par nom, email ou téléphone..."
                    className="search-input"
                />
                <button type="submit" className="search-btn">Rechercher</button>
                {search && (
                    <button type="button" onClick={handleClearSearch} className="clear-btn">
                        Effacer
                    </button>
                )}
            </form>

            {search && (
                <p className="search-info">
                    Résultats pour "{search}" — {pagination.total} client(s) trouvé(s)
                </p>
            )}

            {loading && <div className="admin-loading">Chargement...</div>}
            {error && <div className="admin-error">Erreur: {error}</div>}

            {!loading && !error && (
                <>
                    <div className="clients-count">
                        Total: {pagination.total} client(s)
                    </div>

                    <table className="clients-table">
                        <thead>
                            <tr>
                                <th>Nom</th>
                                <th>Email</th>
                                <th>Téléphone</th>
                                <th>Commandes</th>
                                <th>Total Dépensé</th>
                                <th>Dernière Commande</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {clients.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="empty-row">Aucun client trouvé</td>
                                </tr>
                            ) : (
                                clients.map(client => (
                                    <tr key={client.id}>
                                        <td><strong>{client.prenom}  {client.nom}</strong></td>
                                        <td>{client.email}</td>
                                        <td>{client.telephone}</td>
                                        <td>{client.nb_commandes}</td>
                                        <td className="amount">
                                            {formatPrix(client.total_depense || 0)}
                                        </td>
                                        <td>
                                            {client.derniere_commande
                                                ? new Date(client.derniere_commande).toLocaleDateString('fr-FR')
                                                : '—'
                                            }
                                        </td>
                                        <td>
                                            <Link
                                                to={`/admin/clients/${client.id}`}
                                                className="view-btn"
                                            >
                                                Détails
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>

                    {/* Pagination */}
                    {(offset > 0 || pagination.hasMore) && (
                        <div className="pagination">
                            {offset > 0 && (
                                <button
                                    onClick={() => setOffset(Math.max(0, offset - LIMIT))}
                                    className="page-btn"
                                >
                                    Précédent
                                </button>
                            )}
                            <span className="page-info">
                                {offset + 1} - {Math.min(offset + LIMIT, pagination.total)} sur {pagination.total}
                            </span>
                            {pagination.hasMore && (
                                <button
                                    onClick={() => setOffset(offset + LIMIT)}
                                    className="page-btn"
                                >
                                    Suivant
                                </button>
                            )}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default GestionClients;

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import adminService from '../../services/adminService';
import './Rapports.css';
import formatPrix from '../../utils/formatPrix';

const Rapports = () => {
    const [mode, setMode] = useState('bilan'); // 'bilan' | 'date' | 'periode'
    const [periode, setPeriode] = useState('jour');
    const [datePrecise, setDatePrecise] = useState('');
    const [dateDebut, setDateDebut] = useState('');
    const [dateFin, setDateFin] = useState('');
    const [rapport, setRapport] = useState(null);
    const [loading, setLoading] = useState(false);
    const [exportLoading, setExportLoading] = useState('');
    const [error, setError] = useState(null);

    const handleGenerateRapport = async () => {
        setError(null);
        setLoading(true);
        setRapport(null);

        try {
            let response;
            if (mode === 'bilan') {
                response = await adminService.getRapportBilan(periode);
            } else if (mode === 'date') {
                if (!datePrecise) { setError('Veuillez choisir une date'); setLoading(false); return; }
                response = await adminService.getRapportDatePrecise(datePrecise);
            } else {
                if (!dateDebut || !dateFin) { setError('Veuillez choisir les deux dates'); setLoading(false); return; }
                response = await adminService.getRapportPeriode(dateDebut, dateFin);
            }
            setRapport(response.data);
        } catch (err) {
            setError(err.message || 'Erreur de génération');
        } finally {
            setLoading(false);
        }
    };

    const getExportParams = () => {
        if (mode === 'date') return { date: datePrecise };
        if (mode === 'periode') return { dateDebut, dateFin };
        return { periode };
    };

    const handleExportPDF = async () => {
        setExportLoading('pdf');
        try {
            await adminService.exportPDF(getExportParams());
        } catch (err) {
            alert(err.message || 'Erreur export PDF');
        } finally {
            setExportLoading('');
        }
    };

    const handleExportExcel = async () => {
        setExportLoading('excel');
        try {
            await adminService.exportExcel(getExportParams());
        } catch (err) {
            alert(err.message || 'Erreur export Excel');
        } finally {
            setExportLoading('');
        }
    };

    const periodeLabel = { jour: "Aujourd'hui", semaine: 'Cette semaine', mois: 'Ce mois' };

    return (
        <div className="rapports-page">
            <div className="page-header">
                <h1>Rapports & Analytics</h1>
                <Link to="/admin/dashboard" className="back-btn">Retour</Link>
            </div>

            {/* Sélecteur de mode */}
            <div className="mode-tabs">
                <button
                    className={mode === 'bilan' ? 'tab active' : 'tab'}
                    onClick={() => { setMode('bilan'); setRapport(null); }}
                >
                    Bilan Rapide
                </button>
                <button
                    className={mode === 'date' ? 'tab active' : 'tab'}
                    onClick={() => { setMode('date'); setRapport(null); }}
                >
                    Date Précise
                </button>
                <button
                    className={mode === 'periode' ? 'tab active' : 'tab'}
                    onClick={() => { setMode('periode'); setRapport(null); }}
                >
                    Période Personnalisée
                </button>
            </div>

            {/* Formulaire selon le mode */}
            <div className="rapport-form">
                {mode === 'bilan' && (
                    <div className="form-inline">
                        <label>Période:</label>
                        <select value={periode} onChange={(e) => setPeriode(e.target.value)}>
                            <option value="jour">Aujourd'hui</option>
                            <option value="semaine">Cette semaine</option>
                            <option value="mois">Ce mois</option>
                        </select>
                    </div>
                )}

                {mode === 'date' && (
                    <div className="form-inline">
                        <label>Date:</label>
                        <input
                            type="date"
                            value={datePrecise}
                            onChange={(e) => setDatePrecise(e.target.value)}
                        />
                    </div>
                )}

                {mode === 'periode' && (
                    <div className="form-inline">
                        <label>Du:</label>
                        <input
                            type="date"
                            value={dateDebut}
                            onChange={(e) => setDateDebut(e.target.value)}
                        />
                        <label>Au:</label>
                        <input
                            type="date"
                            value={dateFin}
                            onChange={(e) => setDateFin(e.target.value)}
                        />
                    </div>
                )}

                <button
                    onClick={handleGenerateRapport}
                    disabled={loading}
                    className="generate-btn"
                >
                    {loading ? 'Génération...' : 'Générer le Rapport'}
                </button>
            </div>

            {error && <div className="rapport-error">{error}</div>}

            {/* Résultats du rapport */}
            {rapport && (
                <div className="rapport-result">
                    {/* Titre */}
                    <div className="rapport-title">
                        <h2>
                            {mode === 'bilan' && periodeLabel[rapport.periode]}
                            {mode === 'date' && `Rapport du ${new Date(rapport.date_debut).toLocaleDateString('fr-FR')}`}
                            {mode === 'periode' && `Du ${new Date(rapport.date_debut).toLocaleDateString('fr-FR')} au ${new Date(rapport.date_fin).toLocaleDateString('fr-FR')}`}
                        </h2>

                        {/* Boutons export */}
                        <div className="export-btns">
                            <button
                                onClick={handleExportPDF}
                                disabled={exportLoading === 'pdf'}
                                className="export-btn pdf"
                            >
                                {exportLoading === 'pdf' ? '...' : 'Télécharger PDF'}
                            </button>
                            <button
                                onClick={handleExportExcel}
                                disabled={exportLoading === 'excel'}
                                className="export-btn excel"
                            >
                                {exportLoading === 'excel' ? '...' : 'Télécharger Excel'}
                            </button>
                        </div>
                    </div>

                    {/* KPIs */}
                    <div className="kpi-grid">
                        <div className="kpi-card">
                            <p className="kpi-label">Total Commandes</p>
                            <p className="kpi-value">{rapport.nombre_commandes || 0}</p>
                        </div>
                        <div className="kpi-card highlight">
                            <p className="kpi-label">Chiffre d'Affaires</p>
                            <p className="kpi-value">{formatPrix(rapport.total_ventes || 0)}</p>
                        </div>
                        <div className="kpi-card">
                            <p className="kpi-label">Panier Moyen</p>
                            <p className="kpi-value">{formatPrix(rapport.panier_moyen || 0)}</p>
                        </div>
                        <div className="kpi-card warning">
                            <p className="kpi-label">Annulées</p>
                            <p className="kpi-value">{rapport.commandes_annulees || 0}</p>
                        </div>
                    </div>

                    {/* Répartition par type */}
                    {rapport.repartition_type?.length > 0 && (
                        <div className="rapport-section">
                            <h3>Répartition par Type</h3>
                            <div className="type-grid">
                                {rapport.repartition_type.map(t => (
                                    <div key={t.type_commande} className="type-card">
                                        <p className="type-name">
                                            {{ livraison: 'Livraison', a_emporter: 'À emporter', sur_place: 'Sur place' }[t.type_commande] || t.type_commande}
                                        </p>
                                        <p className="type-count">{t.nombre} commandes</p>
                                        <p className="type-amount">{formatPrix(t.montant || 0)}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Évolution par jour */}
                    {rapport.commandes_par_jour?.length > 1 && (
                        <div className="rapport-section">
                            <h3>Évolution Journalière</h3>
                            <table className="rapport-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Nb Commandes</th>
                                        <th>Montant (€)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rapport.commandes_par_jour.map((jour, i) => (
                                        <tr key={i}>
                                            <td>{new Date(jour.date).toLocaleDateString('fr-FR')}</td>
                                            <td>{jour.nombre}</td>
                                            <td>{parseFloat(jour.montant || 0).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Top produits */}
                    {rapport.top_produits?.length > 0 && (
                        <div className="rapport-section">
                            <h3>Top Produits</h3>
                            <table className="rapport-table">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Produit</th>
                                        <th>Qté Vendue</th>
                                        <th>Revenu (€)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rapport.top_produits.map((p, i) => (
                                        <tr key={i}>
                                            <td><strong>{i + 1}</strong></td>
                                            <td>{p.nom_produit}</td>
                                            <td>{p.quantite_vendue}</td>
                                            <td>{parseFloat(p.revenu || 0).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Message si aucune donnée */}
                    {rapport.nombre_commandes === '0' || rapport.nombre_commandes === 0 ? (
                        <div className="no-data">Aucune commande pour cette période</div>
                    ) : null}
                </div>
            )}
        </div>
    );
};

export default Rapports;

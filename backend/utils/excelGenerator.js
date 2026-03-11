const ExcelJS = require('exceljs');

const generateRapportExcel = async (rapportData) => {
    const {
        date_debut, date_fin,
        nombre_commandes, total_ventes, panier_moyen, commandes_annulees,
        top_produits = [], commandes_par_jour = [],
        par_type = [], commandes_detail = []
    } = rapportData;

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Yamal AlShame';
    workbook.created = new Date();

    // Style commun pour les en-têtes
    const headerStyle = {
        font: { bold: true, color: { argb: 'FFFFFFFF' }, size: 12 },
        fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF667EEA' } },
        alignment: { horizontal: 'center', vertical: 'middle' },
        border: {
            bottom: { style: 'thin', color: { argb: 'FF000000' } }
        }
    };

    // =========== FEUILLE 1: RÉSUMÉ ===========
    const wsResume = workbook.addWorksheet('Résumé');
    wsResume.columns = [
        { width: 35 }, { width: 25 }, { width: 20 }
    ];

    // Titre
    wsResume.mergeCells('A1:C1');
    const titleCell = wsResume.getCell('A1');
    titleCell.value = 'YAMAL ALSHAME - Rapport de Ventes';
    titleCell.font = { bold: true, size: 16, color: { argb: 'FF667EEA' } };
    titleCell.alignment = { horizontal: 'center' };

    // Période
    wsResume.getCell('A3').value = 'Période';
    wsResume.getCell('A3').font = { bold: true };
    wsResume.getCell('B3').value = date_debut === date_fin ? date_debut : `${date_debut} → ${date_fin}`;

    wsResume.getCell('A4').value = 'Généré le';
    wsResume.getCell('A4').font = { bold: true };
    wsResume.getCell('B4').value = new Date().toLocaleString('fr-FR');

    // KPIs
    wsResume.getCell('A6').value = 'INDICATEURS CLÉS';
    wsResume.getCell('A6').font = { bold: true, size: 13 };

    const kpis = [
        ['Total Commandes', nombre_commandes || 0],
        ['Chiffre d\'Affaires (KD)', parseFloat(total_ventes || 0).toFixed(3)],
        ['Panier Moyen (KD)', parseFloat(panier_moyen || 0).toFixed(3)],
        ['Commandes Annulées', commandes_annulees || 0],
    ];

    kpis.forEach((kpi, i) => {
        const row = wsResume.getRow(7 + i);
        row.getCell(1).value = kpi[0];
        row.getCell(1).font = { bold: true };
        row.getCell(2).value = kpi[1];
        row.getCell(2).font = { size: 12 };
        row.getCell(2).alignment = { horizontal: 'left' };
    });

    // Répartition par type
    if (par_type.length > 0) {
        const startRow = 13;
        wsResume.getCell(`A${startRow}`).value = 'RÉPARTITION PAR TYPE';
        wsResume.mergeCells('A13:C13');
        wsResume.getCell('A13').alignment = { horizontal: 'center' };
        wsResume.getCell(`A${startRow}`).font = { bold: true, size: 13 };
        

        const typeHeader = wsResume.getRow(startRow + 1);
        ['Type', 'Nb Commandes', 'Montant (KD)'].forEach((h, i) => {
            const cell = typeHeader.getCell(i + 1);
            cell.value = h;
            Object.assign(cell, headerStyle);
        });

        const typeLabels = { livraison: 'Livraison', a_emporter: 'À emporter', sur_place: 'Sur place' };
        par_type.forEach((t, i) => {
            const row = wsResume.getRow(startRow + 2 + i);
            row.getCell(1).value = typeLabels[t.type_commande] || t.type_commande;
            row.getCell(2).value = t.nombre;
            row.getCell(2).alignment = { horizontal: 'left' };
            row.getCell(3).value = parseFloat(t.montant || 0).toFixed(3);
        });
    }

    // =========== FEUILLE 2: TOP PRODUITS ===========
    if (top_produits.length > 0) {
        const wsProduits = workbook.addWorksheet('Top Produits');
        wsProduits.columns = [
            { header: 'Rang', key: 'rang', width: 8 },
            { header: 'Produit', key: 'produit', width: 35 },
            { header: 'Quantité Vendue', key: 'quantite', width: 18 },
            { header: 'Revenu (KD)', key: 'revenu', width: 15 }
        ];

        // Style en-tête
        wsProduits.getRow(1).eachCell(cell => {
            Object.assign(cell, headerStyle);
        });

        top_produits.forEach((p, i) => {
            wsProduits.addRow({
                rang: i + 1,
                produit: p.nom_produit,
                quantite: p.quantite_vendue,
                revenu: parseFloat(p.revenu || 0).toFixed(3)
            });
        });

        // Bandes alternées
        wsProduits.eachRow((row, rowNumber) => {
            if (rowNumber > 1 && rowNumber % 2 === 0) {
                row.eachCell(cell => {
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0F4FF' } };
                });
            }
        });
    }

    // =========== FEUILLE 3: ÉVOLUTION PAR JOUR ===========
    if (commandes_par_jour.length > 0) {
        const wsJours = workbook.addWorksheet('Évolution');
        wsJours.columns = [
            { header: 'Date', key: 'date', width: 15 },
            { header: 'Nb Commandes', key: 'nombre', width: 18 },
            { header: 'Montant (KD)', key: 'montant', width: 15 }
        ];

        wsJours.getRow(1).eachCell(cell => {
            Object.assign(cell, headerStyle);
        });

        commandes_par_jour.forEach(j => {
            wsJours.addRow({
                date: new Date(j.date).toLocaleDateString('fr-FR'),
                nombre: j.nombre,
                montant: parseFloat(j.montant || 0).toFixed(3)
            });
        });
    }

    // =========== FEUILLE 4: DÉTAIL COMMANDES ===========
    if (commandes_detail.length > 0) {
        const wsCommandes = workbook.addWorksheet('Commandes');
        wsCommandes.columns = [
            { header: 'N° Commande', key: 'numero', width: 22 },
            { header: 'Date', key: 'date', width: 20 },
            { header: 'Client', key: 'client', width: 25 },
            { header: 'Total (KD)', key: 'total', width: 12 },
            { header: 'Statut', key: 'status', width: 14 },
            { header: 'Type', key: 'type', width: 14 }
        ];

        wsCommandes.getRow(1).eachCell(cell => {
            Object.assign(cell, headerStyle);
        });

        commandes_detail.forEach(c => {
            const row = wsCommandes.addRow({
                numero: c.numero_commande,
                date: new Date(c.date_commande).toLocaleString('fr-FR'),
                client: `${c.client_nom} ${c.client_prenom}`,
                total: parseFloat(c.total_prix).toFixed(3),
                status: c.status,
                type: c.type_commande
            });

            // Couleur selon statut
            const statusColors = {
                'annulee': 'FFF8D7DA',
                'en_livraison': 'FFD1ECF1',
                'acceptee': 'FFCFE2FF',
                'payee': 'FFD4EDDA'
            };
            if (statusColors[c.status]) {
                row.getCell('status').fill = {
                    type: 'pattern', pattern: 'solid',
                    fgColor: { argb: statusColors[c.status] }
                };
            }
        });
    }

    // Retourner le buffer
    const buffer = await workbook.xlsx.writeBuffer();
    return buffer;
};

module.exports = { generateRapportExcel };

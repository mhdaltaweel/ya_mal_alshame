const PDFDocument = require('pdfkit');

const generateRapportPDF = (rapportData) => {

    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument({ margin: 50 });
            // stocke les morceaux (chunks) du PDF dans une liste en mémoire
            const buffers = [];

            // Chaque fois qu'un morceau du PDF est généré, on l'ajoute à notre liste
            doc.on('data', (chunk) => buffers.push(chunk));
            // Quand le PDF est terminé, on concatene tous les morceaux en un seul buffer
            doc.on('end', () => resolve(Buffer.concat(buffers)));
            doc.on('error', reject);

            //Extraction des données
            const {
                date_debut, date_fin,
                nombre_commandes, total_ventes, panier_moyen,
                commandes_annulees, top_produits = [],
                commandes_par_jour = [], repartition_type = []
            } = rapportData;

            // =========== EN-TÊTE ===========
            doc.fontSize(22).font('Helvetica-Bold').text('YAMAL ALSHAME', { align: 'center' });
            doc.fontSize(16).font('Helvetica').text('Rapport de Ventes', { align: 'center' });
            doc.moveDown(0.5);
            
            // Ligne séparatrice
            doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
            doc.moveDown(0.5);

            // Période
            if (date_debut === date_fin) {
                doc.fontSize(12).text(`Date: ${new Date(date_debut).toLocaleDateString('fr-FR')}`, { align: 'center' });
            } else {
                doc.fontSize(12).text(
                    `Période: ${new Date(date_debut).toLocaleDateString('fr-FR')} → ${new Date(date_fin).toLocaleDateString('fr-FR')}`,
                    { align: 'center' }
                );
            }
            doc.fontSize(10).fillColor('#666').text(
                `Généré le: ${new Date().toLocaleString('fr-FR')}`,
                { align: 'center' }
            );
            doc.fillColor('#000');
            doc.moveDown(1);

            // =========== KPIs ===========
            doc.fontSize(14).font('Helvetica-Bold').text('Résumé Exécutif');
            doc.moveDown(0.5);

            const kpis = [
                { label: 'Total Commandes', value: nombre_commandes || 0 },
                { label: 'Chiffre d\'Affaires', value: `${parseFloat(total_ventes || 0).toFixed(3)} KD` },
                { label: 'Panier Moyen', value: `${parseFloat(panier_moyen || 0).toFixed(3)} KD` },
                { label: 'Commandes Annulées', value: commandes_annulees || 0 },
            ];

            const boxWidth = 112;
            const boxHeight = 55;
            let xKpi = 50;
            const yKpi = doc.y;

            kpis.forEach((kpi) => {
                doc.rect(xKpi, yKpi, boxWidth, boxHeight).fill('#f0f4ff').stroke('#667eea');
                doc.fillColor('#333').fontSize(9).font('Helvetica')
                    .text(kpi.label, xKpi + 5, yKpi + 8, { width: boxWidth - 10, align: 'center' });
                doc.fillColor('#667eea').fontSize(14).font('Helvetica-Bold')
                    .text(String(kpi.value), xKpi + 5, yKpi + 25, { width: boxWidth - 10, align: 'center' });
                xKpi += boxWidth + 8;
            });
            doc.fillColor('#000');
            doc.y = yKpi + boxHeight + 20;
            doc.moveDown(0.5);

            // =========== RÉPARTITION PAR TYPE ===========
            if (repartition_type.length > 0) {
                doc.fontSize(14).font('Helvetica-Bold').text('Répartition par Type');
                doc.moveDown(0.5);
                const typeLabels = {
                    'livraison': 'Livraison',
                    'a_emporter': 'À emporter',
                    'sur_place': 'Sur place'
                };
                repartition_type.forEach(t => {
                    doc.fontSize(11).font('Helvetica')
                        .text(`• ${typeLabels[t.type_commande] || t.type_commande}: ${t.nombre} commandes — ${parseFloat(t.montant || 0).toFixed(3)} KD`);
                });
                doc.moveDown(1);
            }

            // =========== ÉVOLUTION PAR JOUR (si période > 1 jour) ===========
            if (commandes_par_jour.length > 1) {
                doc.fontSize(14).font('Helvetica-Bold').text('Évolution Journalière');
                doc.moveDown(0.5);

                // En-têtes tableau
                const colDate = 50, colNb = 250, colMontant = 380;
                const yHeader = doc.y;
                doc.rect(50, yHeader, 500, 20).fill('#667eea');
                doc.fillColor('#fff').fontSize(10).font('Helvetica-Bold');
                doc.text('Date', colDate + 5, yHeader + 5);
                doc.text('Nb Commandes', colNb, yHeader + 5);
                doc.text('Montant (KD)', colMontant, yHeader + 5);
                doc.fillColor('#000');
                doc.y = yHeader + 20;

                commandes_par_jour.forEach((jour, i) => {
                    const yRow = doc.y;
                    const bg = i % 2 === 0 ? '#f9f9f9' : '#ffffff';
                    doc.rect(50, yRow, 500, 18).fill(bg);
                    doc.fillColor('#333').fontSize(10).font('Helvetica');
                    doc.text(new Date(jour.date).toLocaleDateString('fr-FR'), colDate + 5, yRow + 4);
                    doc.text(String(jour.nombre), colNb, yRow + 4);
                    doc.text(parseFloat(jour.montant || 0).toFixed(3), colMontant, yRow + 4);
                    doc.fillColor('#000');
                    doc.y = yRow + 18;
                });
                doc.moveDown(1);
            }

            // =========== TOP PRODUITS ===========
            if (top_produits.length > 0) {
                doc.fontSize(14).font('Helvetica-Bold').text('Top Produits');
                doc.moveDown(0.5);

                const colProduit = 50, colQte = 320, colRevenu = 430;
                const yHeader2 = doc.y;
                doc.rect(50, yHeader2, 500, 20).fill('#667eea');
                doc.fillColor('#fff').fontSize(10).font('Helvetica-Bold');
                doc.text('Produit', colProduit + 5, yHeader2 + 5);
                doc.text('Qté Vendue', colQte, yHeader2 + 5);
                doc.text('Revenu (KD)', colRevenu, yHeader2 + 5);
                doc.fillColor('#000');
                doc.y = yHeader2 + 20;

                top_produits.forEach((p, i) => {
                    const yRow = doc.y;
                    const bg = i % 2 === 0 ? '#f9f9f9' : '#ffffff';
                    doc.rect(50, yRow, 500, 18).fill(bg);
                    doc.fillColor('#333').fontSize(10).font('Helvetica');
                    doc.text(p.nom_produit, colProduit + 5, yRow + 4, { width: 260 });
                    doc.text(String(p.quantite_vendue), colQte, yRow + 4);
                    doc.text(parseFloat(p.revenu || 0).toFixed(3), colRevenu, yRow + 4);
                    doc.fillColor('#000');
                    doc.y = yRow + 18;
                });
            }

            // =========== PIED DE PAGE ===========
            doc.moveDown(2);
            doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
            doc.moveDown(0.5);
            doc.fontSize(9).fillColor('#999')
                .text('Yamal AlShame — Rapport généré automatiquement', { align: 'center' });

            doc.end();
        } catch (err) {
            reject(err);
        }
    });
};

module.exports = { generateRapportPDF };

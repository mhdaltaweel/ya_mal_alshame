const Rapport = require('../models/Rapport');
const { generateRapportPDF } = require('../utils/pdfGenerator');
const { generateRapportExcel } = require('../utils/excelGenerator');


// GET /api/admin/rapports/bilan?periode=jour|semaine|mois
exports.getRapportBilan = async (req, res) => {
    try {
        const { periode = 'jour' } = req.query;

        const { dateDebut, dateFin } = Rapport.getPeriodeDates(periode);

        let data;
        if (periode === 'jour') {
            data = await Rapport.getBilanJour(dateDebut);
        } else {
            data = await Rapport.getBilanPeriode(dateDebut, dateFin);
        }

        data.periode = periode;

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        console.error('Erreur getRapportBilan:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la génération du rapport'
        });
    }
};

// GET /api/admin/rapports/date?date=YYYY-MM-DD
exports.getRapportDatePrecise = async (req, res) => {
    try {
        const { date } = req.query;

        if (!date) {
            return res.status(400).json({
                success: false,
                message: 'Paramètre "date" obligatoire (format: YYYY-MM-DD)'
            });
        }

        // Vérifier format de date
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(date)) {
            return res.status(400).json({
                success: false,
                message: 'Format de date invalide (attendu: YYYY-MM-DD)'
            });
        }

        const data = await Rapport.getBilanJour(date);
        data.periode = 'date_precise';

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        console.error('Erreur getRapportDatePrecise:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la génération du rapport'
        });
    }
};

// GET /api/admin/rapports/periode?dateDebut=YYYY-MM-DD&dateFin=YYYY-MM-DD
exports.getRapportPeriodePersonnalisee = async (req, res) => {
    try {
        const { dateDebut, dateFin } = req.query;

        if (!dateDebut || !dateFin) {
            return res.status(400).json({
                success: false,
                message: 'Paramètres "dateDebut" et "dateFin" obligatoires'
            });
        }

        if (new Date(dateDebut) > new Date(dateFin)) {
            return res.status(400).json({
                success: false,
                message: 'dateDebut doit être avant dateFin'
            });
        }

        const data = await Rapport.getBilanPeriode(dateDebut, dateFin);
        data.periode = 'personnalisee';

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        console.error('Erreur getRapportPeriodePersonnalisee:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la génération du rapport'
        });
    }
};

// GET /api/admin/rapports/export/pdf?periode=...&date=...&dateDebut=...&dateFin=...
exports.exportRapportPDF = async (req, res) => {
    try {
        const { periode, date, dateDebut, dateFin } = req.query;

        let data;

        if (date) {
            data = await Rapport.getBilanJour(date);
            data.periode = 'date_precise';
        } else if (dateDebut && dateFin) {
            data = await Rapport.getBilanPeriode(dateDebut, dateFin);
            data.periode = 'personnalisee';
        } else {
            const dates = Rapport.getPeriodeDates(periode || 'jour');
            if (periode === 'jour') {
                data = await Rapport.getBilanJour(dates.dateDebut);
            } else {
                data = await Rapport.getBilanPeriode(dates.dateDebut, dates.dateFin);
            }
            data.periode = periode || 'jour';
        }

        const pdfBuffer = await generateRapportPDF(data);

        const filename = `rapport_${data.date_debut}_${data.date_fin}.pdf`;

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Length', pdfBuffer.length);

        res.send(pdfBuffer);
    } catch (error) {
        console.error('Erreur exportRapportPDF:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la génération du PDF'
        });
    }
};

// GET /api/admin/rapports/export/excel?...
exports.exportRapportExcel = async (req, res) => {
    try {
        const { periode, date, dateDebut, dateFin } = req.query;

        let data;

        if (date) {
            data = await Rapport.getBilanJour(date);
            data.periode = 'date_precise';
        } else if (dateDebut && dateFin) {
            data = await Rapport.getBilanPeriode(dateDebut, dateFin);
            data.periode = 'personnalisee';
        } else {
            const dates = Rapport.getPeriodeDates(periode || 'jour');
            if (periode === 'jour') {
                data = await Rapport.getBilanJour(dates.dateDebut);
            } else {
                data = await Rapport.getBilanPeriode(dates.dateDebut, dates.dateFin);
            }
            data.periode = periode || 'jour';
        }

        const excelBuffer = await generateRapportExcel(data);

        const filename = `rapport_${data.date_debut}_${data.date_fin}.xlsx`;

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Length', excelBuffer.length);

        res.send(excelBuffer);
    } catch (error) {
        console.error('Erreur exportRapportExcel:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la génération du fichier Excel'
        });
    }
};

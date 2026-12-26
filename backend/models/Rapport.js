const db = require('../config/database');


class Rapport {

    // bilan d'une journée précise
    static async getBilanJour(date){
        // calcule indicateurs de vente
        const summaryQuery = `
            SELECT Count(*) as nombre_commandes,
                -- excluent mtn en_attente et annulee
                SUM(CASE WHEN status NOT IN ( 'annulee' , 'en_attente' ) THEN total_prix ELSE 0 END) as total_ventes,
                -- c'est null pour éviter l'erreur de calcule la moyenne
                AVG (CASE WHEN status NOT IN ( 'annulee' , 'en_attente' ) THEN total_prix ELSE NULL END) as panier_moyen,
                SUM(CASE WHEN status = 'en_attente' THEN 1 ELSE 0 END) as en_attente,
                SUM(CASE WHEN status = 'payee' THEN 1 ELSE 0 END ) as payee,
                SUM(CASE WHEN status = 'acceptee' THEN 1 ELSE 0 END ) as acceptee,
                SUM(CASE WHEN status = 'en_livraison' THEN 1 ELSE 0 END) as en_livraison,
                SUM(CASE WHEN status = 'annulee' THEN 1 ELSE 0 END) as commandes_annulees
            FROM commandes
            WHERE DATE(date_commande) = ?
        `;
        const [summary] = await db.execute(summaryQuery , [date]);

        // top produits du jour
        const topProduitsQuery = `
                SELECT dc.nom_produit , 
                        SUM(dc.quantite) as quantite_vendue,
                        SUM(dc.sous_total) as revenu
                FROM details_commandes dc
                        INNER JOIN commandes c ON dc.commande_id = c.id
                WHERE DATE(c.date_commande) = ? AND c.status NOT IN ( 'annulee' , 'en_attente' )
                GROUP BY dc.nom_produit
                ORDER BY quantite_vendue DESC
                LIMIT 10
        `;

        const [topProduits] = await db.execute(topProduitsQuery , [date]);

        // detailes par type de commande
        const typeQuery = `
            SELECT type_commande , COUNT(*) as nombre ,
                    SUM(total_prix) as montant
            FROM commandes
            WHERE DATE(date_commande) = ? AND status NOT IN ( 'annulee' , 'en_attente' )
            GROUP BY type_commande
        `;

        const [parType] = await db.execute(typeQuery , [date]);

        // Détails commandes pour export
        const commandesQuery = `
            SELECT c.numero_commande, c.date_commande,
                    u.nom as client_nom, u.prenom as client_prenom,
                    c.total_prix, c.status, c.type_commande
            FROM commandes c
            INNER JOIN users u ON c.user_id = u.id
            WHERE DATE(c.date_commande) = ?
            ORDER BY c.date_commande DESC
        `;
        const [commandes] = await db.execute(commandesQuery, [date]);

        return{
            periode : 'jour',
            date_debut : date,
            date_fin : date,
            ...summary[0],
            top_produits : topProduits,
            commandes_par_jour : [], // renvoient la même structure que autre fonctions
            par_type : parType,
            commandes_detail : commandes
        };
    }

    // Bilan d'une période (semaine, mois, personnalisée)
    static async getBilanPeriode(dateDebut, dateFin) {
        const summaryQuery = `
            SELECT 
                COUNT(*) as nombre_commandes,
                SUM(CASE WHEN status NOT IN ('annulee', 'en_attente') THEN total_prix ELSE 0 END) as total_ventes,
                AVG(CASE WHEN status NOT IN ('annulee', 'en_attente') THEN total_prix ELSE NULL END) as panier_moyen,
                SUM(CASE WHEN status = 'en_attente' THEN 1 ELSE 0 END) as en_attente,
                SUM(CASE WHEN status = 'payee' THEN 1 ELSE 0 END) as payee,
                SUM(CASE WHEN status = 'acceptee' THEN 1 ELSE 0 END) as acceptee,
                SUM(CASE WHEN status = 'en_livraison' THEN 1 ELSE 0 END) as en_livraison,
                SUM(CASE WHEN status = 'annulee' THEN 1 ELSE 0 END) as commandes_annulees
            FROM commandes
            WHERE DATE(date_commande) BETWEEN ? AND ?
        `;
        const [summary] = await db.execute(summaryQuery, [dateDebut, dateFin]);

        // Top produits
        const topProduitsQuery = `
            SELECT dc.nom_produit,
                    SUM(dc.quantite) as quantite_vendue,
                    SUM(dc.sous_total) as revenu
            FROM details_commandes dc
            INNER JOIN commandes c ON dc.commande_id = c.id
            WHERE DATE(c.date_commande) BETWEEN ? AND ? AND c.status NOT IN ('annulee', 'en_attente')
            GROUP BY dc.nom_produit
            ORDER BY quantite_vendue DESC
            LIMIT 10
        `;
        const [topProduits] = await db.execute(topProduitsQuery, [dateDebut, dateFin]);

        // Évolution par jour
        const parJourQuery = `
            SELECT DATE(date_commande) as date,
                    COUNT(*) as nombre,
                    SUM(CASE WHEN status NOT IN ('annulee', 'en_attente') THEN total_prix ELSE 0 END) as montant
            FROM commandes
            WHERE DATE(date_commande) BETWEEN ? AND ?
            GROUP BY DATE(date_commande)
            ORDER BY date ASC
        `;
        const [parJour] = await db.execute(parJourQuery, [dateDebut, dateFin]);

        // Répartition par type
        const typeQuery = `
            SELECT type_commande, COUNT(*) as nombre,
                    SUM(total_prix) as montant
            FROM commandes
            WHERE DATE(date_commande) BETWEEN ? AND ? AND status NOT IN ('annulee', 'en_attente')
            GROUP BY type_commande
        `;
        const [parType] = await db.execute(typeQuery, [dateDebut, dateFin]);

        // Détails commandes pour export
        const commandesQuery = `
            SELECT c.numero_commande, c.date_commande,
                    u.nom as client_nom, u.prenom as client_prenom,
                    c.total_prix, c.status, c.type_commande
            FROM commandes c
            INNER JOIN users u ON c.user_id = u.id
            WHERE DATE(c.date_commande) BETWEEN ? AND ?
            ORDER BY c.date_commande DESC
        `;
        const [commandes] = await db.execute(commandesQuery, [dateDebut, dateFin]);

        return {
            date_debut: dateDebut,
            date_fin: dateFin,
            ...summary[0],
            top_produits: topProduits,
            commandes_par_jour: parJour,
            par_type: parType,
            commandes_detail: commandes
        };
    }

    // Calcul des dates selon la période
    static getPeriodeDates(periode) {
        const now = new Date();
        let dateDebut, dateFin;

        // const format = (d) => d.toISOString(); // YYYY-MM-DD
        // YYYY-MM-DD
        const format = (d) => {
            const mois = String(d.getMonth() + 1).padStart(2, '0');
            const jour = String(d.getDate()).padStart(2, '0');
            return `${d.getFullYear()}-${mois}-${jour}`;
        };

        switch (periode) {
            case 'jour':
                dateDebut = format(now);
                dateFin = format(now);
                break;
            case 'semaine':
                const monday = new Date(now);
                monday.setDate(now.getDate() - (now.getDay() + 6) % 7);
                dateDebut = format(monday);
                dateFin = format(now);
                break;
            case 'mois':
                dateDebut = format(new Date(now.getFullYear(), now.getMonth(), 1));
                dateFin = format(now);
                break;
            default:
                dateDebut = format(now);
                dateFin = format(now);
        }

        return { dateDebut, dateFin };
    }
}

module.exports = Rapport;
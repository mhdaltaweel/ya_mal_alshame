const Commande = require('../models/Commande');
const Panier = require('../models/Panier');
const Paiement = require('../models/Paiement');
const {validationResult} = require('express-validator');
const { broadcastNewOrder } = require('./adminController');


// Creer une commande depuis le panier
exports.createCommande = async (req,res) =>{
    try {
        // validation
        const error = validationResult(req);
        if(!error.isEmpty()){
            return res.status(400).json({
                success : false,
                error: error.array()
            });
        }

        const userId = req.userId;
        // on cherche que ses 3 valeurs car ça ce que on veux le user envoie vers 
        // le back end 
        const {
            type_commande,  
            adresse_livraison,
            instructions_speciales
        } = req.body;

        // chercher les itmes du panier
        const panierItems = await Panier.getPanierItmes(userId);

        if(panierItems.length === 0 ){
            return res.status(400).json({
                success : false ,
                message : ' votre panier est vide'
            });
        }
        
        // aucune ligne vide ou négative, même si elle est déjà en base
        if(panierItems.some(item => !(item.quantite >= 1))){
            return res.status(400).json({
                success : false ,
                message : 'panier invalide, videz-le et recommencez'
            });
        }

        // verifier l'adresses pour livraison
        if(type_commande === 'livraison' && !adresse_livraison){
            return res.status(400).json({
                success : false ,
                message : 'adresse de livraison est requise'
            });
        }

        // calcule le total avec les MEMES articles que ceux mis dans la commande
        // (ne pas relire le panier ici : il a pu changer entre les 2 lectures)
        const sous_total = panierItems.reduce(
            (total, item) => total + Math.round(Number(item.prix_total) * 100), 0
        ) / 100;

        // calcule les fais de livraison
        let frais_livraison = 0;
        if(type_commande === 'livraison'){
            frais_livraison = sous_total >= 10 ? 0 : 1 ;
        }

        const montants_reduction = 0 ; // à FAIRE pour les points de fidélité
        const total_prix = sous_total + frais_livraison - montants_reduction;

        // preparation les donnes de la commande
        const commandeData = {
            user_id : userId,
            adresse_livraison,
            sous_total ,
            frais_livraison,
            code_promo_utiliser : null,
            montants_reduction , 
            total_prix ,
            type_commande,
            instructions_speciales,
            items : panierItems.map(item =>({
                produit_id : item.produit_id,
                nom_produit : item.nom_produit,
                quantite : item.quantite,
                prix_unitaire : parseFloat(item.prix_unitaire),
                sous_total : parseFloat(item.prix_total)
            }))
        };

        // verifier si une commande en_attente existe deja
        const existingCommande = await Commande.findPendingByUser(userId);

        let commande_id, numero_commande;

        if (existingCommande) {
            // ........................<>............................. //
            // le contenu/montant change -> les anciens liens de paiement en doivent plus valoir
            await Paiement.annulerPaiementsEnAttente(existingCommande.id);
            // ........................<>............................ //

            // mettre à jour la commande existante avec les nouveaux articles
            const misAJour = await Commande.updateFromPanier(existingCommande.id, commandeData);

            // la commande vient d'etre payée ou annulée (paiement validé au meme moment)
            if (!misAJour) {
                return res.status(409).json({
                    success : false,
                    code : 'COMMANDE_NON_MODIFIABLE',
                    message : 'votre commande vient d\'être payée ou annulée, actualisez la page'
                });
            }
            commande_id = existingCommande.id;
            numero_commande = existingCommande.numero_commande;
        } else {
            // creer une nouvelle commande
            const result = await Commande.create(commandeData);
            commande_id = result.commande_id;
            numero_commande = result.numero_commande;
        }

        // chercher la commande complete
        const commandeDetails = await Commande.getDetails(commande_id , userId);

        // Notifier les admins en temps reel
        broadcastNewOrder({
            commande_id , 
            numero_commande , 
            client_id : userId , 
            total_prix , 
            type_commande , 
            date : new Date().toISOString()
        });

        res.status(201).json({
            success : true,
            message : 'commande creee avec succes ',
            data : {
                commande_id,
                numero_commande,
                // Directement au même niveau commande,item que commande_id et numero_commande
                ...commandeDetails 
            }
        });
    } catch (error) {
        console.error('Erreur lors de la création de la commande:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la création de la commande'
        });
    }
};

// chercher toutes les commandes de l'utilisateur 
exports.getMesCommande = async (req,res) =>{
    try {
        const userId = req.userId;
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0 ;

        const commandes = await Commande.findByUser(userId,limit,offset);
        const stats = await Commande.getUserStats(userId);

        res.status(200).json({
            success : true, 
            data : {
                commandes,
                stats
            }
        });
    } catch (error) {
        console.error('Erreur lors de la recuperation des commandes : ' , error);
        console.error('Stack trace:', error.stack);
        res.status(500).json({
            success : false,
            message : 'erreur lors la recuperation des commandes',
            error: error.message
        });
    }
};

// chercher les détails d'une commande 
exports.getMesCommandeDetails = async (req,res)=>{
    try {
        const userId = req.userId;
        const { id } = req.params;

        const commandeDetails = await Commande.getDetails(id,userId);

        if(!commandeDetails){
            return res.status(404).json({
                success : false,
                message : 'commande non trouvee'
            });
        }

        res.status(200).json({
            success : true,
            data : commandeDetails
        });
    } catch (error) {
        console.log('errur lors de la recuperation de la commandes : ' , error);
        res.status(500).json({
            success : false,
            message : 'erreur lors la recuperation de la commandes'
        });
    }
};

exports.cancelCommande = async (req,res) =>{
    try {
        const userId = req.userId;
        const { id } = req.params;

        const cancelled = await Commande.cancel(id , userId,'client');

        if(!cancelled){
            return res.status(400).json({
                success : false,
                message : 'impossible annuler cette commande '
            });
        }

        res.status(200).json({
            success : true,
            data : 'commande annulée avec succes'
        });
    } catch (error) {
        console.log('errur lors annulation : ' , error);
        res.status(500).json({
            success : false,
            message : 'erreur lors annulation'
        });
    }
};

// cacule les frais de livraison

exports.calculateFrais = async (req, res) => {
    try {
        const userId = req.userId;
        const { type_commande } = req.body;

        const totaux = await Panier.getTotal(userId);
        const sous_total = parseFloat(totaux.total);

        let frais_livraison = 0;
        if (type_commande === 'livraison') {
            frais_livraison = sous_total >= 10 ? 0 : 1;
        }

        const total_prix = sous_total + frais_livraison;

        res.status(200).json({
            success: true,
            data: {
                sous_total,
                frais_livraison,
                total_prix,
                livraison_gratuite: sous_total >= 10
            }
        });

    } catch (error) {
        console.error('Erreur calcul frais:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};
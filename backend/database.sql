CREATE DATABASE IF NOT EXISTS ya_mal_alshame
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE ya_mal_alshame;

-- test
-- table roles
CREATE TABLE IF NOT EXISTS roles(
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100),
    description TEXT
);

-- Insertion des rôles par défaut
INSERT INTO roles (id, nom, description) VALUES
(1, 'client', 'Utilisateur client standard qui peut passer des commandes'),
(2, 'admin', 'Administrateur qui peut gérer les produits et les commandes'),
(3, 'superadmin', 'Super administrateur avec tous les droits')
ON DUPLICATE KEY UPDATE nom=nom;

CREATE TABLE IF NOT EXISTS permissions(
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100),
    description TEXT
);
-- tablea qui fait le lien entre rôles et permissions
CREATE TABLE IF NOT EXISTS role_permissions(
    role_id INT NOT NULL,
    permission_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (role_id, permission_id),
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
);

-- table des utilisateur 
CREATE TABLE IF NOT EXISTS users(
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    telephone VARCHAR(20) NOT NULL,
    password VARCHAR(200) NOT NULL,
    role_id INT NOT NULL,
    token_version INT NOT NULL DEFAULT 0,
    reset_password_token VARCHAR(255) NULL,
    reset_password_expires DATETIME NULL,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
    -- role ENUM('client' , 'admin' , 'superadmin') DEFAULT 'client'
);

-- table categories
CREATE TABLE IF NOT EXISTS categories(
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL UNIQUE,
    description TEXT NULL,
    image VARCHAR(500) NULL,
    ordre_affichage INT DEFAULT 0,
    est_actif BOOLEAN DEFAULT TRUE

)ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- table produits
CREATE TABLE IF NOT EXISTS produits(
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    prix DECIMAL(10,2) NOT NULL CHECK (prix > 0),
    image VARCHAR(500) NULL,
    categorie_id INT NOT NULL,
    est_disponible BOOLEAN DEFAULT TRUE,
    ordre_affichage INT DEFAULT 0,
    -- GESTION DES PRODUITS EN PROMOTION
    prix_promo DECIMAL(10,2) NULL ,
    pourcentage_reduction DECIMAL(5,2) NULL,
    date_debut_promo DATETIME NULL,
    date_fin_promo DATETIME NULL,
    updated_by INT NULL ,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    -- Clé étrangère vers la table categories
    FOREIGN KEY (categorie_id) REFERENCES categories(id) ON DELETE RESTRICT ON UPDATE CASCADE
);


-- table commande c'est le tableau apres le panier
CREATE TABLE IF NOT EXISTS commandes(
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero_commande VARCHAR(50) NOT NULL,
    user_id INT NOT NULL,
    adresse_livraison TEXT,

    -- montants
    sous_total DECIMAL(10,2) NOT NULL CHECK (sous_total >= 0),
    frais_livraison DECIMAL(10,2) DEFAULT 0 CHECK (frais_livraison >= 0),
    code_promo_utiliser VARCHAR(50) NULL,
    montants_reduction DECIMAL(10,2) DEFAULT 0 CHECK (montants_reduction >= 0),
    total_prix DECIMAL (10,2) NOT NULL CHECK (total_prix >= 0),

    -- status
    status ENUM('en_attente', 'payee', 'acceptee', 'en_livraison', 'annulee') DEFAULT 'en_attente',
    type_commande ENUM('livraison', 'a_emporter', 'sur_place') NOT NULL,

    instructions_speciales TEXT NULL,

    -- Gestion des annulations
    est_annulee BOOLEAN DEFAULT FALSE,
    annulee_par ENUM('client', 'admin') NULL,
    annulee_par_user_id INT NULL,
    date_annulation DATETIME NULL,

    -- Dates
    date_commande DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Clés étrangères
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (annulee_par_user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- tablea details commandes pour faire un point sur
-- la quantité of chaque produit dans le commande (pannier)
CREATE TABLE IF NOT EXISTS details_commandes(
    id INT AUTO_INCREMENT PRIMARY KEY,
    commande_id INT NOT NULL,
    produit_id INT NOT NULL,
    nom_produit VARCHAR(200),
    quantite INT NOT NULL CHECK (quantite > 0),
    prix_unitaire DECIMAL(10,2) NOT NULL CHECK (prix_unitaire >= 0),
    sous_total DECIMAL(10,2) NOT NULL CHECK (sous_total >= 0),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (commande_id) REFERENCES commandes(id) ON DELETE CASCADE,
    FOREIGN KEY (produit_id) REFERENCES produits(id) ON DELETE CASCADE
    
);


-- Table des paiements/transactions
CREATE TABLE IF NOT EXISTS paiements(
    id INT AUTO_INCREMENT PRIMARY KEY,
    commande_id INT NOT NULL,
    
    -- Informations du paiement
    montant DECIMAL(10,2) NOT NULL CHECK (montant > 0),
    methode_paiement ENUM('carte_bancaire_en_ligne', 'especes','paypal') NOT NULL,
    statut ENUM('en_attente', 'reussi', 'echoue', 'rembourse', 'annule') DEFAULT 'en_attente',
    
    -- Références externes (Stripe, PayPal, etc.)
    transaction_id VARCHAR(255) NULL UNIQUE COMMENT 'ID de la passerelle de paiement',
    reference_externe VARCHAR(255) NULL COMMENT 'Numéro de transaction banque/passerelle',
    
    -- Informations de remboursement
    est_remboursement BOOLEAN DEFAULT FALSE,
    paiement_original_id INT NULL COMMENT 'Si remboursement, ID du paiement original',
    montant_rembourse DECIMAL(10,2) DEFAULT 0,
    date_remboursement DATETIME NULL,
    raison_remboursement TEXT NULL,
    
    -- Détails supplémentaires
    message_erreur TEXT NULL COMMENT 'Si échec, raison d',
    note TEXT NULL COMMENT 'Notes internes',

    -- Dates
    date_paiement DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Clés étrangères
    FOREIGN KEY (commande_id) REFERENCES commandes(id) ON DELETE RESTRICT,
    FOREIGN KEY (paiement_original_id) REFERENCES paiements(id) ON DELETE SET NULL
);
ALTER TABLE paiements
    MODIFY methode_paiement ENUM('carte_bancaire_en_ligne', 'especes', 'paypal') NOT NULL;


-- Table panier
CREATE TABLE IF NOT EXISTS panier(
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Clé étrangère
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);


-- Table des items du panier 
-- c'est comme details_commandes 
-- stocker que le panier contient combien de pizza et coca par exemple
-- mais là c'est temporaire et modifiable 
CREATE TABLE IF NOT EXISTS panier_items(
    id INT AUTO_INCREMENT PRIMARY KEY,
    panier_id INT NOT NULL,
    produit_id INT NOT NULL,
    nom_produit VARCHAR(200) NOT NULL,
    quantite INT NOT NULL CHECK (quantite > 0),
    prix_unitaire DECIMAL(10,2) NOT NULL CHECK (prix_unitaire >= 0),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Clés étrangères
    FOREIGN KEY (panier_id) REFERENCES panier(id) ON DELETE CASCADE,
    FOREIGN KEY (produit_id) REFERENCES produits(id) ON DELETE CASCADE,
    
    -- Un produit ne peut être qu'une seule fois dans le même panier
    UNIQUE KEY unique_panier_produit (panier_id, produit_id)

);
CREATE DATABASE IF NOT EXISTS ya_mal_alshame
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE ya_mal_alshame;

-- new

-- table roles 
CREATE TABLE IF NOT EXISTS roles(
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100),
    description TEXT
);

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
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
    --role ENUM('client' , 'admin' , 'superadmin') DEFAULT 'client',
);

-- table categories
CREATE TABLE IF NOT EXISTS categories(
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL UNIQUE,
    description TEXT NULL,
    image VARCHAR(255) NULL,
    ordre_affichage INT DEFAULT 0,
    est_actif BOOLEAN DEFAULT TRUE

);

-- table produits
CREATE TABLE IF NOT EXISTS produits(
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    prix DECIMAL(10,2) NOT NULL CHECK (prix > 0),
    image VARCHAR(255) NULL,
    categorie_id INT NOT NULL,
    est_disponible BOOLEAN DEFAULT TRUE,
    ordre_affichage INT DEFAULT 0,
    -- Clé étrangère vers la table categories
    FOREIGN KEY (categorie_id) REFERENCES categories(id) ON DELETE RESTRICT ON UPDATE CASCADE
);

-- ADMIN (mot de passe : password123)
INSERT INTO users (email, mot_de_passe, prenom, nom, role, actif, date_creation)
VALUES ('admin@shopflow.com', '$2a$10$UXJL6CWSqBfQQuK4DkFx4uW6aJoV5uuMZHJ3S.zFYhm1r/bZpEFOKs', 'Admin', 'ShopFlow', 'ADMIN', true, NOW());

-- SELLER (mot de passe : password123)
INSERT INTO users (email, mot_de_passe, prenom, nom, role, actif, date_creation)
VALUES ('seller@shopflow.com', '$2a$10$UXJL6CWSqBfQQuK4DkFx4uW6aJoV5uuMZHJ3S.zFYhm1r/bZpEFOKs', 'Jean', 'Vendeur', 'SELLER', true, NOW());

-- CUSTOMER (mot de passe : password123)
INSERT INTO users (email, mot_de_passe, prenom, nom, role, actif, date_creation)
VALUES ('client@shopflow.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', 'Marie', 'Cliente', 'CUSTOMER', true, NOW());

-- SELLER PROFILE
INSERT INTO seller_profiles (user_id, nom_boutique, description, logo, note)
VALUES (2, 'Tech Store', 'Meilleurs produits tech', null, null);

-- CATEGORIES
INSERT INTO categories (nom, description, parent_id)
VALUES ('Electronique', 'Produits electroniques', null);
INSERT INTO categories (nom, description, parent_id)
VALUES ('Vetements', 'Mode et habillement', null);
INSERT INTO categories (nom, description, parent_id)
VALUES ('Smartphones', 'Telephones intelligents', 1);

-- PRODUCTS
INSERT INTO products (seller_id, nom, description, prix, prix_promo, stock, actif, date_creation)
VALUES (2, 'iPhone 15', 'Dernier iPhone Apple', 999.99, 899.99, 50, true, NOW());
INSERT INTO products (seller_id, nom, description, prix, prix_promo, stock, actif, date_creation)
VALUES (2, 'Samsung Galaxy S24', 'Dernier Samsung flagship', 799.99, null, 30, true, NOW());
INSERT INTO products (seller_id, nom, description, prix, prix_promo, stock, actif, date_creation)
VALUES (2, 'T-Shirt Blanc', 'T-shirt coton premium', 29.99, null, 100, true, NOW());

-- PRODUCT CATEGORIES
INSERT INTO product_categories (product_id, category_id) VALUES (1, 1);
INSERT INTO product_categories (product_id, category_id) VALUES (1, 3);
INSERT INTO product_categories (product_id, category_id) VALUES (2, 1);
INSERT INTO product_categories (product_id, category_id) VALUES (3, 2);

-- COUPON
INSERT INTO coupons (code, type, valeur, usages_actuels, actif)
VALUES ('PROMO10', 'PERCENT', 10, 0, true);
INSERT INTO clients (nom, segment) VALUES
('Jean Dupont', 'ENTREPRISE'),
('Marie Martin', 'PARTICULIER'),
('Société ABC', 'ENTREPRISE')
ON CONFLICT DO NOTHING;

INSERT INTO users (username, password_hash, role) VALUES
('admin', '$2b$10$rZ5FqVz0qVz0qVz0qVz0qeK5YhJX5YhJX5YhJX5YhJX5YhJX5YhJXm', 'ADMIN'),
('gestionnaire1', '$2b$10$rZ5FqVz0qVz0qVz0qVz0qeK5YhJX5YhJX5YhJX5YhJX5YhJX5YhJXm', 'USER'),
('risk1', '$2b$10$rZ5FqVz0qVz0qVz0qVz0qeK5YhJX5YhJX5YhJX5YhJX5YhJX5YhJXm', 'RISK_MANAGER')
ON CONFLICT DO NOTHING;

INSERT INTO loans (client_id, montant, taux_annuel, duree_mois, date_debut, capital_restant, jours_retard, statut) VALUES
(1, 5000000, 0.055, 60, '2024-01-01', 4200000, 0, 'SAIN'),
(1, 2000000, 0.04, 24, '2023-06-01', 800000, 32, 'RETARD'),
(2, 1000000, 0.06, 36, '2024-03-01', 950000, 0, 'SAIN')
ON CONFLICT DO NOTHING;

INSERT INTO accounts (client_id, numero, solde, devise) VALUES
(1, 'ACC001', -300000, 'XOF'),
(2, 'ACC002', -2500000, 'XOF'),
(3, 'ACC003', 100000, 'XOF')
ON CONFLICT DO NOTHING;

INSERT INTO overdrafts (client_id, account_id, montant_autorise, montant_utilise, date_debut, date_fin, jours_depassement, statut) VALUES
(1, 1, 500000, 300000, '2025-01-01', '2025-12-31', 0, 'SAIN'),
(2, 2, 2000000, 2500000, '2025-01-01', '2025-12-31', 90, 'DOUTEUX')
ON CONFLICT DO NOTHING;

-- ============================================================
-- SCHEMA PMS COMPLET
-- ============================================================

CREATE TABLE IF NOT EXISTS clients (
  id        SERIAL PRIMARY KEY,
  nom       VARCHAR(100) NOT NULL,
  segment   VARCHAR(20) DEFAULT 'PARTICULIER'
);

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  username      VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(20) DEFAULT 'USER' -- ADMIN | USER | RISK_MANAGER
);

CREATE TABLE IF NOT EXISTS loans (
  id                SERIAL PRIMARY KEY,
  client_id         INTEGER REFERENCES clients(id),
  montant           NUMERIC(18,2) NOT NULL,
  taux_annuel       NUMERIC(6,4) NOT NULL,
  duree_mois        INTEGER NOT NULL,
  date_debut        DATE NOT NULL,
  capital_restant   NUMERIC(18,2),
  jours_retard      INTEGER DEFAULT 0,
  statut            VARCHAR(20) DEFAULT 'SAIN' -- SAIN | RETARD | DOUTEUX
);

CREATE TABLE IF NOT EXISTS loan_schedules (
  id              SERIAL PRIMARY KEY,
  loan_id         INTEGER REFERENCES loans(id),
  num_echeance    INTEGER NOT NULL,
  date_echeance   DATE NOT NULL,
  montant_total   NUMERIC(18,2),
  capital         NUMERIC(18,2),
  interets        NUMERIC(18,2),
  capital_restant NUMERIC(18,2),
  statut          VARCHAR(20) DEFAULT 'EN_ATTENTE'
);

CREATE TABLE IF NOT EXISTS accounts (
  id        SERIAL PRIMARY KEY,
  client_id INTEGER REFERENCES clients(id),
  numero    VARCHAR(20) UNIQUE NOT NULL,
  solde     NUMERIC(18,2) DEFAULT 0,
  devise    VARCHAR(3) DEFAULT 'XOF'
);

CREATE TABLE IF NOT EXISTS overdrafts (
  id                SERIAL PRIMARY KEY,
  client_id         INTEGER REFERENCES clients(id),
  account_id        INTEGER REFERENCES accounts(id),
  montant_autorise  NUMERIC(18,2) NOT NULL,
  montant_utilise   NUMERIC(18,2) DEFAULT 0,
  date_debut        DATE,
  date_fin          DATE,
  jours_depassement INTEGER DEFAULT 0,
  statut            VARCHAR(20) DEFAULT 'SAIN' -- SAIN | RETARD | DOUTEUX
);

CREATE TABLE IF NOT EXISTS commitments (
  id            SERIAL PRIMARY KEY,
  client_id     INTEGER REFERENCES clients(id),
  mois          VARCHAR(7) NOT NULL, -- format YYYY-MM
  exposition    NUMERIC(18,2) DEFAULT 0,
  provision     NUMERIC(18,2) DEFAULT 0,
  statut        VARCHAR(20) DEFAULT 'SAIN',
  score_risque  NUMERIC(5,2) DEFAULT 0,
  UNIQUE (client_id, mois)
);

CREATE TABLE IF NOT EXISTS risk_score (
  id            SERIAL PRIMARY KEY,
  commitment_id INTEGER REFERENCES commitments(id),
  score         NUMERIC(5,2),
  criteres      JSONB,
  created_at    TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_log (
  id          SERIAL PRIMARY KEY,
  action      VARCHAR(100),
  ressource   VARCHAR(100),
  utilisateur VARCHAR(50),
  details     JSONB,
  created_at  TIMESTAMP DEFAULT NOW()
);

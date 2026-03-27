# 📊 Guide de Mapping des Données - Pour la Banque

## Comment remplir les tables avec VOS données bancaires

Ce guide explique comment faire correspondre vos données existantes avec les tables de l'application PMS.

---

## 📋 Table 1 : CLIENTS

### Structure de la table
```sql
clients (
  id,           -- Généré automatiquement
  nom,          -- Nom du client
  segment       -- ENTREPRISE ou PARTICULIER
)
```

### Où trouver ces données dans VOTRE système ?

**Exemple de correspondance :**

| Votre système bancaire | → | Table PMS |
|------------------------|---|-----------|
| Nom_Client / Raison_Sociale | → | nom |
| Type_Client (PME/Particulier) | → | segment |

**Exemple de données :**
```csv
nom,segment
SARL TRANSPORT DIALLO,ENTREPRISE
Amadou KANE,PARTICULIER
SA IMPORT EXPORT,ENTREPRISE
Fatou SECK,PARTICULIER
```

**Script SQL d'import :**
```sql
-- Si vous avez une table "clients_existants" dans votre ancien système
INSERT INTO clients (nom, segment)
SELECT 
  nom_client,
  CASE 
    WHEN type_client IN ('PME', 'ENTREPRISE', 'SOCIETE') THEN 'ENTREPRISE'
    ELSE 'PARTICULIER'
  END
FROM votre_table_clients_existante;
```

---

## 💰 Table 2 : LOANS (Prêts)

### Structure de la table
```sql
loans (
  id,              -- Généré automatiquement
  client_id,       -- Référence au client
  montant,         -- Montant initial du prêt
  taux_annuel,     -- Taux d'intérêt (ex: 0.055 pour 5.5%)
  duree_mois,      -- Durée en mois
  date_debut,      -- Date de début du prêt
  capital_restant, -- Capital restant à rembourser
  jours_retard,    -- Nombre de jours de retard
  statut           -- SAIN, RETARD, DOUTEUX
)
```

### Correspondance avec VOS données

| Votre système | → | Table PMS |
|--------------|---|-----------|
| Numero_Dossier_Pret | → | (référence pour retrouver client_id) |
| Montant_Accorde | → | montant |
| Taux_Interet | → | taux_annuel (diviser par 100 si en %) |
| Duree_Mois / Echeances | → | duree_mois |
| Date_Octroi / Date_Debut | → | date_debut |
| Solde_Restant / Capital_Du | → | capital_restant |
| Jours_Impaye | → | jours_retard |
| Classe_Risque | → | statut |

**Exemple de données :**
```csv
client_id,montant,taux_annuel,duree_mois,date_debut,capital_restant,jours_retard,statut
1,5000000,0.055,60,2024-01-15,4200000,0,SAIN
2,2000000,0.065,36,2023-06-01,800000,45,RETARD
3,10000000,0.05,120,2022-03-01,7500000,0,SAIN
```

**Script SQL d'import :**
```sql
-- Exemple d'import depuis votre système
INSERT INTO loans (client_id, montant, taux_annuel, duree_mois, date_debut, capital_restant, jours_retard, statut)
SELECT 
  c.id,                          -- ID du client dans la nouvelle table
  p.montant_accorde,
  p.taux_interet / 100,          -- Convertir 5.5 en 0.055
  p.duree_mois,
  p.date_octroi,
  p.solde_restant,
  COALESCE(p.jours_impaye, 0),
  CASE 
    WHEN p.jours_impaye = 0 THEN 'SAIN'
    WHEN p.jours_impaye <= 90 THEN 'RETARD'
    ELSE 'DOUTEUX'
  END
FROM votre_table_prets p
JOIN clients c ON c.nom = p.nom_client;  -- Faire le lien avec le client
```

---

## 🏦 Table 3 : ACCOUNTS (Comptes)

### Structure
```sql
accounts (
  id,        -- Généré automatiquement
  client_id, -- Référence au client
  numero,    -- Numéro de compte
  solde,     -- Solde actuel (peut être négatif)
  devise     -- XOF, EUR, USD...
)
```

### Correspondance

| Votre système | → | Table PMS |
|--------------|---|-----------|
| Numero_Compte | → | numero |
| Solde_Compte | → | solde |
| Code_Devise | → | devise |

**Exemple :**
```csv
client_id,numero,solde,devise
1,SN001234567890,-500000,XOF
2,SN001234567891,1200000,XOF
3,SN001234567892,-2000000,XOF
```

**Script SQL :**
```sql
INSERT INTO accounts (client_id, numero, solde, devise)
SELECT 
  c.id,
  a.numero_compte,
  a.solde_actuel,
  COALESCE(a.devise, 'XOF')
FROM votre_table_comptes a
JOIN clients c ON c.nom = a.nom_titulaire;
```

---

## 📉 Table 4 : OVERDRAFTS (Découverts)

### Structure
```sql
overdrafts (
  id,
  client_id,
  account_id,
  montant_autorise,    -- Limite autorisée
  montant_utilise,     -- Montant actuellement utilisé
  date_debut,
  date_fin,
  jours_depassement,   -- Jours de dépassement de la limite
  statut
)
```

### Correspondance

| Votre système | → | Table PMS |
|--------------|---|-----------|
| Plafond_Decouvert | → | montant_autorise |
| Utilisation_Decouvert | → | montant_utilise |
| Date_Debut_Autorisation | → | date_debut |
| Date_Fin_Autorisation | → | date_fin |

**Exemple :**
```csv
client_id,account_id,montant_autorise,montant_utilise,date_debut,date_fin,jours_depassement,statut
1,1,1000000,500000,2025-01-01,2025-12-31,0,SAIN
2,2,2000000,2500000,2025-01-01,2025-12-31,90,DOUTEUX
```

---

## 📊 Table 5 : COMMITMENTS (Engagements mensuels)

### Structure
```sql
commitments (
  id,
  client_id,
  mois,           -- Format: YYYY-MM (ex: 2025-01)
  exposition,     -- Total exposition du client
  provision,      -- Provisions constituées
  statut,
  score_risque
)
```

### Comment calculer ?

Cette table se remplit généralement AUTOMATIQUEMENT via l'application quand vous faites une extraction mensuelle.

Mais si vous avez déjà ces données :

**Exemple :**
```csv
client_id,mois,exposition,provision,statut,score_risque
1,2025-01,5000000,0,SAIN,2.5
2,2025-01,2500000,125000,RETARD,5.8
```

---

## 🔧 Script Complet d'Import

Créez un fichier `import_donnees_banque.sql` :

```sql
-- 1. IMPORTER LES CLIENTS
INSERT INTO clients (nom, segment)
SELECT 
  nom_client,
  CASE 
    WHEN type_client IN ('PME', 'ENTREPRISE') THEN 'ENTREPRISE'
    ELSE 'PARTICULIER'
  END
FROM votre_ancienne_table_clients;

-- 2. IMPORTER LES COMPTES
INSERT INTO accounts (client_id, numero, solde, devise)
SELECT 
  c.id,
  a.numero_compte,
  a.solde,
  'XOF'
FROM votre_ancienne_table_comptes a
JOIN clients c ON c.nom = a.nom_client;

-- 3. IMPORTER LES PRÊTS
INSERT INTO loans (client_id, montant, taux_annuel, duree_mois, date_debut, capital_restant, jours_retard, statut)
SELECT 
  c.id,
  p.montant,
  p.taux / 100,
  p.duree,
  p.date_debut,
  p.capital_restant,
  COALESCE(p.jours_retard, 0),
  CASE 
    WHEN p.jours_retard = 0 THEN 'SAIN'
    WHEN p.jours_retard <= 90 THEN 'RETARD'
    ELSE 'DOUTEUX'
  END
FROM votre_ancienne_table_prets p
JOIN clients c ON c.nom = p.nom_client;

-- 4. IMPORTER LES DÉCOUVERTS
INSERT INTO overdrafts (client_id, account_id, montant_autorise, montant_utilise, date_debut, date_fin, jours_depassement, statut)
SELECT 
  c.id,
  a.id,
  d.plafond,
  d.utilisation,
  d.date_debut,
  d.date_fin,
  CASE WHEN d.utilisation > d.plafond THEN d.jours_depassement ELSE 0 END,
  CASE 
    WHEN d.utilisation <= d.plafond THEN 'SAIN'
    WHEN d.jours_depassement <= 90 THEN 'RETARD'
    ELSE 'DOUTEUX'
  END
FROM votre_ancienne_table_decouvert d
JOIN clients c ON c.nom = d.nom_client
JOIN accounts a ON a.client_id = c.id;
```

---

## 📝 Checklist pour la Banque

- [ ] Identifier vos tables sources (ancien système)
- [ ] Mapper chaque colonne avec les tables PMS
- [ ] Créer les scripts SQL d'import
- [ ] Tester l'import sur une copie de la base
- [ ] Vérifier les données importées
- [ ] Créer les utilisateurs
- [ ] Former les utilisateurs

---

## 🆘 Besoin d'aide ?

Si vos données sont dans un format différent (Excel, CSV, autre SGBD), contactez le développeur pour adapter les scripts d'import.

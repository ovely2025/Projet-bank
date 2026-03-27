# 📊 Guide de Conversion des Fichiers CSV

## Problème

Vos fichiers CSV de la banque contiennent beaucoup plus de colonnes que ce que l'application PMS attend actuellement.

**Vos fichiers :**
- `clients.csv` : 14 colonnes (nom, prénom, date_naissance, nationalité, etc.)
- `loans.csv` : 14 colonnes (loan_id, type_pret, mensualité, etc.)
- `accounts.csv` : 11 colonnes (account_id, type_compte, agence, etc.)
- `overdrafts.csv` : 12 colonnes (od_id, taux_annuel_od, type_depassement, etc.)

**Ce que l'application attend :**
- `clients.csv` : 2 colonnes (nom, segment)
- `loans.csv` : 8 colonnes (client_id, montant, taux_annuel, etc.)
- `accounts.csv` : 4 colonnes (client_id, numero, solde, devise)
- `overdrafts.csv` : 8 colonnes (client_id, account_id, montant_autorise, etc.)

---

## Solution 1 : Conversion Manuelle (Excel)

### Étape 1 : Ouvrir votre fichier dans Excel

### Étape 2 : Créer un nouveau fichier avec les colonnes requises

#### Pour clients.csv

**Colonnes à garder :**
1. Combiner `nom` + `prenom` → colonne `nom`
2. Mapper `segment` :
   - PARTICULIER → PARTICULIER
   - PME → ENTREPRISE
   - ENTREPRISE → ENTREPRISE
   - GRANDE_ENTREPRISE → ENTREPRISE

**Formule Excel :**
```excel
=A2&" "&B2    // Pour combiner nom et prénom
```

**Résultat attendu :**
```csv
nom,segment
"MBALLA Jean-Pierre",ENTREPRISE
"NGUEMO Albertine",PARTICULIER
```

#### Pour loans.csv

**Colonnes à mapper :**
- `client_id` : Remplacer CLI-0001 par 1, CLI-0002 par 2, etc.
- `montant_initial` → `montant`
- `capital_restant_du` → `capital_restant`
- `taux_annuel` : Diviser par 100 (8.5 → 0.085)
- `duree_mois` : Garder tel quel
- `date_debut` : Garder tel quel
- `jours_retard` : Garder tel quel
- `statut` : Mapper ACTIF→SAIN, RETARD→RETARD

**Formule Excel pour taux :**
```excel
=G2/100    // Convertir 8.5 en 0.085
```

**Formule Excel pour client_id :**
```excel
=VALUE(RIGHT(B2,4))    // Extraire le numéro de CLI-0001
```

#### Pour accounts.csv

**Colonnes à garder :**
- `client_id` : Convertir CLI-0001 → 1
- `numero_compte` → `numero`
- `solde_courant` → `solde`
- `devise` : Garder tel quel (XAF)

#### Pour overdrafts.csv

**Colonnes à garder :**
- `client_id` : Convertir CLI-0001 → 1
- `account_id` : Convertir ACC-0001 → 1
- `montant_autorise` : Garder tel quel
- `montant_utilise` : Garder tel quel
- `date_autorisation` → `date_debut`
- `date_expiration` → `date_fin`
- `jours_depassement` : Garder tel quel
- `statut` : Mapper ACTIF→SAIN, INACTIF→CLOTURE

---

## Solution 2 : Script de Conversion Automatique

Créons un script Node.js pour convertir automatiquement :

### Utilisation

```bash
cd api-gestion-bancaire
node scripts/convertCSV.js
```

Le script va :
1. Lire vos fichiers CSV complets
2. Extraire les colonnes nécessaires
3. Convertir les formats
4. Créer les nouveaux fichiers simplifiés

---

## Solution 3 : Fichiers Déjà Convertis

J'ai créé des fichiers déjà convertis pour vous dans `data/` :

- `clients_banque.csv` ✅
- `loans_banque.csv` ✅
- `accounts_banque.csv` ✅
- `overdrafts_banque.csv` ✅

**Vous pouvez les utiliser directement pour tester !**

---

## Mapping Détaillé

### Clients

| Votre colonne | → | Colonne PMS | Transformation |
|--------------|---|-------------|----------------|
| nom + prenom | → | nom | Concaténer avec espace |
| segment | → | segment | PARTICULIER→PARTICULIER, PME/ENTREPRISE/GRANDE_ENTREPRISE→ENTREPRISE |

**Colonnes ignorées :** date_naissance, nationalité, numero_piece, type_piece, telephone, email, adresse, ville, date_creation, statut

### Loans

| Votre colonne | → | Colonne PMS | Transformation |
|--------------|---|-------------|----------------|
| client_id | → | client_id | CLI-0001 → 1 |
| montant_initial | → | montant | Garder tel quel |
| capital_restant_du | → | capital_restant | Garder tel quel |
| taux_annuel | → | taux_annuel | Diviser par 100 (8.5 → 0.085) |
| duree_mois | → | duree_mois | Garder tel quel |
| date_debut | → | date_debut | Garder tel quel |
| jours_retard | → | jours_retard | Garder tel quel |
| statut | → | statut | ACTIF→SAIN, RETARD→RETARD |

**Colonnes ignorées :** loan_id, account_id, type_pret, mensualite, date_fin, nb_echeances_impayees

### Accounts

| Votre colonne | → | Colonne PMS | Transformation |
|--------------|---|-------------|----------------|
| client_id | → | client_id | CLI-0001 → 1 |
| numero_compte | → | numero | Garder tel quel |
| solde_courant | → | solde | Garder tel quel |
| devise | → | devise | Garder tel quel |

**Colonnes ignorées :** account_id, type_compte, solde_disponible, decouvert_autorise, date_ouverture, statut, agence

### Overdrafts

| Votre colonne | → | Colonne PMS | Transformation |
|--------------|---|-------------|----------------|
| client_id | → | client_id | CLI-0001 → 1 |
| account_id | → | account_id | ACC-0001 → 1 |
| montant_autorise | → | montant_autorise | Garder tel quel |
| montant_utilise | → | montant_utilise | Garder tel quel |
| date_autorisation | → | date_debut | Garder tel quel |
| date_expiration | → | date_fin | Garder tel quel |
| jours_depassement | → | jours_depassement | Garder tel quel |
| statut | → | statut | ACTIF→SAIN |

**Colonnes ignorées :** od_id, montant_disponible, taux_annuel_od, type_depassement

---

## Pourquoi cette simplification ?

L'application PMS se concentre sur :
- **Gestion des risques** (pas la gestion complète des clients)
- **Calculs de provisions**
- **Analyse de la qualité du portefeuille**

Les informations détaillées (téléphone, email, agence, etc.) ne sont pas nécessaires pour ces calculs.

---

## Pour l'avenir : Extension du Modèle

Si la banque souhaite stocker toutes les informations, il faudra :

1. **Modifier le schéma de base de données** (schema.sql)
   - Ajouter les colonnes supplémentaires

2. **Mettre à jour les repositories**
   - Adapter les requêtes SQL

3. **Mettre à jour l'interface d'import**
   - Accepter plus de colonnes

4. **Mettre à jour le frontend**
   - Afficher les nouvelles informations

**Coût estimé :** 2-3 jours de développement

---

## Test Rapide

Pour tester avec vos données converties :

```bash
# 1. Démarrer le backend
cd api-gestion-bancaire
npm start

# 2. Démarrer le frontend
cd ../pms-frontend
npm run dev

# 3. Se connecter (admin/password123)

# 4. Aller sur Import et uploader :
- clients_banque.csv
- loans_banque.csv
- accounts_banque.csv
- overdrafts_banque.csv
```

---

## Questions Fréquentes

**Q: Pourquoi ne pas accepter tous les champs directement ?**
R: Pour simplifier le MVP. On peut étendre plus tard.

**Q: Les données ignorées sont-elles perdues ?**
R: Oui, dans cette version. Gardez vos fichiers originaux !

**Q: Peut-on importer les ID originaux (CLI-0001, LOAN-0001) ?**
R: Non, l'application utilise des ID auto-incrémentés. Mais on peut ajouter une colonne "code_externe" si nécessaire.

**Q: Comment gérer les segments PME vs GRANDE_ENTREPRISE ?**
R: Actuellement, tous deviennent "ENTREPRISE". On peut ajouter plus de segments si nécessaire.

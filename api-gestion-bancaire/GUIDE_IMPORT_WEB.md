# 📥 Guide d'Import de Données via Interface Web

## Vue d'ensemble

L'application PMS Bancaire dispose d'une interface web intuitive pour importer vos données bancaires sans avoir besoin de connaissances techniques.

---

## 🚀 Accès à l'interface d'import

### Étape 1 : Connexion
1. Connectez-vous à l'application avec un compte **ADMIN**
2. Dans le menu de navigation, cliquez sur **📥 Import**

### Étape 2 : Préparation des fichiers

L'interface vous permet d'importer 4 types de données :

#### 1️⃣ Clients (OBLIGATOIRE)
Fichier CSV contenant la liste de vos clients.

**Format requis :**
```csv
nom,segment
"Entreprise ABC",ENTREPRISE
"Jean Dupont",PARTICULIER
```

**Colonnes :**
- `nom` : Nom du client ou raison sociale
- `segment` : ENTREPRISE ou PARTICULIER

#### 2️⃣ Prêts (Optionnel)
Fichier CSV contenant les prêts accordés.

**Format requis :**
```csv
client_id,montant,taux_annuel,duree_mois,date_debut,capital_restant,jours_retard,statut
1,5000000,0.055,60,2024-01-15,4200000,0,SAIN
```

**Colonnes :**
- `client_id` : ID du client (correspond à l'ordre dans clients.csv)
- `montant` : Montant initial du prêt
- `taux_annuel` : Taux d'intérêt (0.055 = 5.5%)
- `duree_mois` : Durée en mois
- `date_debut` : Date de début (format YYYY-MM-DD)
- `capital_restant` : Capital restant à rembourser
- `jours_retard` : Nombre de jours de retard
- `statut` : SAIN, RETARD, ou DOUTEUX

#### 3️⃣ Comptes (Optionnel)
Fichier CSV contenant les comptes bancaires.

**Format requis :**
```csv
client_id,numero,solde,devise
1,SN001234567890,-500000,XOF
```

**Colonnes :**
- `client_id` : ID du client
- `numero` : Numéro de compte
- `solde` : Solde actuel (peut être négatif)
- `devise` : Code devise (XOF, EUR, USD...)

#### 4️⃣ Découverts (Optionnel)
Fichier CSV contenant les autorisations de découvert.

**Format requis :**
```csv
client_id,account_id,montant_autorise,montant_utilise,date_debut,date_fin,jours_depassement,statut
1,1,1000000,500000,2025-01-01,2025-12-31,0,SAIN
```

---

## 📝 Processus d'import étape par étape

### 1. Télécharger les modèles

Pour chaque type de données, cliquez sur **"📄 Télécharger le modèle"**. Cela télécharge un fichier CSV exemple avec le bon format.

### 2. Remplir les fichiers

Ouvrez les fichiers téléchargés avec Excel ou LibreOffice :
1. Supprimez les lignes d'exemple
2. Ajoutez vos propres données
3. Enregistrez au format CSV

**⚠️ Important :**
- Gardez les noms de colonnes exacts
- Respectez le format des dates (YYYY-MM-DD)
- Les taux doivent être en décimal (0.055 et non 5.5%)
- Utilisez des guillemets pour les noms avec virgules

### 3. Sélectionner les fichiers

Dans l'interface web :
1. Cliquez sur le bouton de sélection de fichier pour chaque type
2. Choisissez votre fichier CSV préparé
3. Un ✅ apparaît quand le fichier est sélectionné

### 4. Lancer l'import

1. Vérifiez que tous vos fichiers sont sélectionnés
2. Cliquez sur **"🚀 Importer les données"**
3. Attendez la fin du traitement (quelques secondes à quelques minutes selon le volume)

### 5. Vérifier les résultats

Un message de succès s'affiche avec :
- Nombre de clients importés
- Nombre de prêts importés
- Nombre de comptes importés
- Nombre de découverts importés

---

## 💡 Conseils pratiques

### Préparer vos données depuis Excel

Si vos données sont dans Excel :

1. **Exporter en CSV :**
   - Fichier > Enregistrer sous
   - Choisir "CSV (séparateur : virgule)"

2. **Vérifier l'encodage :**
   - Ouvrir le CSV avec Notepad++
   - Vérifier que l'encodage est UTF-8

3. **Tester avec un petit échantillon :**
   - Commencez par importer 5-10 lignes
   - Vérifiez que tout fonctionne
   - Puis importez le reste

### Gérer les client_id

Les `client_id` dans les fichiers loans, accounts, et overdrafts doivent correspondre à l'ordre des clients dans clients.csv :

**clients.csv :**
```csv
nom,segment
Client A,ENTREPRISE    ← client_id = 1
Client B,PARTICULIER   ← client_id = 2
Client C,ENTREPRISE    ← client_id = 3
```

**loans.csv :**
```csv
client_id,montant,...
1,5000000,...          ← Prêt pour Client A
2,1000000,...          ← Prêt pour Client B
```

### Import incrémental

Vous pouvez importer les données en plusieurs fois :
1. D'abord les clients
2. Puis les prêts
3. Puis les comptes
4. Enfin les découverts

---

## 🔒 Sécurité

- Seuls les utilisateurs **ADMIN** peuvent importer des données
- Chaque import est enregistré dans l'audit
- Les fichiers ne sont pas stockés sur le serveur (traitement en mémoire)
- Sauvegardez vos fichiers CSV originaux

---

## ❌ Résolution de problèmes

### Erreur : "Le fichier clients.csv est obligatoire"
→ Vous devez au minimum sélectionner le fichier clients.csv

### Erreur : "Veuillez sélectionner un fichier CSV valide"
→ Le fichier doit avoir l'extension .csv

### Erreur lors de l'import
→ Vérifiez que :
- Les colonnes ont les bons noms
- Les dates sont au format YYYY-MM-DD
- Les nombres n'ont pas de séparateurs de milliers
- Les client_id existent dans clients.csv

### Import partiel
→ Si certaines lignes échouent :
- Vérifiez les logs d'erreur
- Corrigez les lignes problématiques
- Réimportez uniquement ces lignes

---

## 📞 Support

En cas de problème, contactez votre administrateur système ou le support technique.

---

## 🎯 Exemple complet

### Scénario : Importer 3 clients avec leurs prêts

**1. clients.csv**
```csv
nom,segment
"SARL TRANSPORT DIALLO",ENTREPRISE
"Amadou KANE",PARTICULIER
"SA IMPORT EXPORT",ENTREPRISE
```

**2. loans.csv**
```csv
client_id,montant,taux_annuel,duree_mois,date_debut,capital_restant,jours_retard,statut
1,5000000,0.055,60,2024-01-15,4200000,0,SAIN
1,2000000,0.065,36,2023-06-01,800000,45,RETARD
2,1000000,0.06,36,2024-03-01,950000,0,SAIN
3,10000000,0.05,120,2022-03-01,7500000,0,SAIN
```

**3. accounts.csv**
```csv
client_id,numero,solde,devise
1,SN001234567890,-500000,XOF
2,SN001234567891,1200000,XOF
3,SN001234567892,-2000000,XOF
```

**Résultat attendu :**
- 3 clients importés
- 4 prêts importés
- 3 comptes importés

---

## ✅ Checklist avant import

- [ ] Fichiers CSV préparés avec le bon format
- [ ] Colonnes nommées correctement
- [ ] Dates au format YYYY-MM-DD
- [ ] Taux en décimal (0.055 et non 5.5%)
- [ ] client_id cohérents entre les fichiers
- [ ] Test effectué avec un échantillon
- [ ] Sauvegarde des fichiers originaux
- [ ] Connexion avec un compte ADMIN

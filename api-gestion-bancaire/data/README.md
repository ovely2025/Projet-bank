# 📁 Dossier de Données d'Exemple

Ce dossier contient des exemples de fichiers CSV pour vous aider à comprendre le format attendu.

## Fichiers d'exemple

- `exemple_clients.csv` - Exemple de données clients
- `exemple_loans.csv` - Exemple de données de prêts
- `exemple_accounts.csv` - Exemple de comptes bancaires

## Comment utiliser ces exemples

1. **Examinez les fichiers** pour comprendre la structure
2. **Créez vos propres fichiers** en suivant le même format
3. **Remplacez les données d'exemple** par vos vraies données bancaires
4. **Placez vos fichiers** dans ce dossier avec les noms :
   - `clients.csv`
   - `loans.csv`
   - `accounts.csv`
   - `overdrafts.csv` (optionnel)

## Format des fichiers

### clients.csv
```csv
nom,segment
Nom du client,ENTREPRISE ou PARTICULIER
```

### loans.csv
```csv
client_id,montant,taux_annuel,duree_mois,date_debut,capital_restant,jours_retard,statut
1,5000000,0.055,60,2024-01-15,4200000,0,SAIN
```

**Notes importantes :**
- `taux_annuel` : Format décimal (0.055 = 5.5%)
- `date_debut` : Format YYYY-MM-DD
- `statut` : SAIN, RETARD, ou DOUTEUX
- `client_id` : Doit correspondre à l'ID dans clients.csv

### accounts.csv
```csv
client_id,numero,solde,devise
1,SN001234567890,-500000,XOF
```

**Notes :**
- `solde` : Peut être négatif (découvert)
- `devise` : XOF, EUR, USD, etc.

## Import des données

Une fois vos fichiers prêts, exécutez :

```bash
node scripts/importBankData.js
```

## Besoin d'aide ?

Consultez le fichier `GUIDE_MAPPING_DONNEES.md` pour plus de détails sur le mapping de vos données.

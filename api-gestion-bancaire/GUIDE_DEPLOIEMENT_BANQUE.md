# 🏦 Guide de Déploiement - PMS Bancaire

## Pour la Banque : Comment connecter vos données

### 📋 Prérequis

1. **Serveur avec :**
   - Node.js 16+ installé
   - PostgreSQL 12+ installé
   - Accès administrateur

2. **Vos données bancaires** dans l'un de ces formats :
   - Fichiers CSV/Excel
   - Base de données existante (PostgreSQL, MySQL, Oracle, etc.)
   - Fichiers SQL d'export

---

## 🚀 Étapes de déploiement

### Étape 1 : Installation sur le serveur de la banque

```bash
# 1. Copier l'application sur votre serveur
cd /opt
git clone [votre-repo] pms-bancaire
cd pms-bancaire/api-gestion-bancaire

# 2. Installer les dépendances
npm install
```

### Étape 2 : Configuration de la base de données

```bash
# 1. Créer la base de données PostgreSQL
sudo -u postgres psql
CREATE DATABASE pms_banque_production;
CREATE USER pms_user WITH PASSWORD 'votre_mot_de_passe_fort';
GRANT ALL PRIVILEGES ON DATABASE pms_banque_production TO pms_user;
\q

# 2. Créer les tables (structure vide)
psql -U pms_user -d pms_banque_production -f sql/schema.sql
```

### Étape 3 : Configuration de l'application

Créer le fichier `.env` avec VOS informations :

```bash
nano .env
```

Contenu du fichier `.env` :

```env
# VOTRE configuration de base de données
DB_HOST=localhost
DB_PORT=5432
DB_NAME=pms_banque_production
DB_USER=pms_user
DB_PASSWORD=VotreMotDePasseFort123!

# Configuration serveur
PORT=3000

# Sécurité (générer une clé unique)
JWT_SECRET=VotreCleSecrete_Unique_Aleatoire_2025
JWT_EXPIRES_IN=8h
```

### Étape 4 : Import de VOS données

#### Option A : Import depuis fichiers CSV

1. **Préparer vos fichiers CSV** dans le dossier `data/` :

**data/clients.csv** :
```csv
nom,segment
Entreprise ABC,ENTREPRISE
Jean Dupont,PARTICULIER
Société XYZ,ENTREPRISE
```

**data/loans.csv** :
```csv
client_id,montant,taux_annuel,duree_mois,date_debut,capital_restant,jours_retard,statut
1,5000000,0.055,60,2024-01-01,4200000,0,SAIN
2,1000000,0.06,36,2024-03-01,950000,0,SAIN
```

2. **Exécuter l'import** :
```bash
node scripts/importBankData.js
```

#### Option B : Import depuis votre base existante

Si vous avez déjà une base de données, modifiez le script `scripts/importBankData.js` :

```javascript
// Adapter selon VOS tables existantes
await importFromExistingDB({
  host: 'votre_ancien_serveur',
  port: 5432,
  database: 'votre_ancienne_base',
  user: 'votre_user',
  password: 'votre_password'
});
```

#### Option C : Import manuel via SQL

```bash
# Si vous avez des fichiers SQL d'export
psql -U pms_user -d pms_banque_production -f vos_donnees.sql
```

### Étape 5 : Créer les utilisateurs de la banque

```bash
# Créer un utilisateur admin pour la banque
node scripts/createBankUsers.js
```

Le script créera :
- 1 compte ADMIN (directeur)
- 1 compte RISK_MANAGER (responsable risques)
- 2 comptes USER (gestionnaires)

### Étape 6 : Démarrer l'application

```bash
# Test en mode développement
npm start

# OU en production avec PM2
npm install -g pm2
pm2 start server.js --name pms-bancaire
pm2 save
pm2 startup
```

### Étape 7 : Déployer le frontend

```bash
cd ../pms-frontend

# 1. Configurer l'URL de l'API
nano src/api/axios.js
# Changer: baseURL: 'http://votre-serveur:3000/api'

# 2. Build pour production
npm install
npm run build

# 3. Déployer avec nginx
sudo cp -r dist/* /var/www/html/pms/
```

---

## 🔒 Sécurité en Production

### 1. Firewall
```bash
# Autoriser uniquement les ports nécessaires
sudo ufw allow 3000/tcp  # API
sudo ufw allow 80/tcp    # Frontend HTTP
sudo ufw allow 443/tcp   # Frontend HTTPS
sudo ufw enable
```

### 2. HTTPS avec Let's Encrypt
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d votre-domaine.com
```

### 3. Backup automatique
```bash
# Créer un script de backup quotidien
sudo nano /etc/cron.daily/backup-pms

#!/bin/bash
pg_dump -U pms_user pms_banque_production > /backup/pms_$(date +%Y%m%d).sql
find /backup -name "pms_*.sql" -mtime +30 -delete
```

---

## 📊 Maintenance

### Vérifier les logs
```bash
pm2 logs pms-bancaire
```

### Redémarrer l'application
```bash
pm2 restart pms-bancaire
```

### Backup manuel
```bash
pg_dump -U pms_user pms_banque_production > backup_$(date +%Y%m%d).sql
```

### Mise à jour de l'application
```bash
cd /opt/pms-bancaire
git pull
cd api-gestion-bancaire
npm install
pm2 restart pms-bancaire
```

---

## 🆘 Support

En cas de problème :
1. Vérifier les logs : `pm2 logs`
2. Vérifier PostgreSQL : `sudo systemctl status postgresql`
3. Tester la connexion DB : `node testAuth.js`

---

## 📞 Contact Développeur

[Vos informations de contact]

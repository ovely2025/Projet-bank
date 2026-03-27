# ✅ Checklist de Livraison - À faire AVANT de livrer à la banque

## 🗑️ Fichiers à SUPPRIMER

### 1. Données de test et développement
```bash
# Supprimer les données de test
rm -f sql/seed.sql                    # Données fictives de développement
rm -f data/exemple_*.csv              # Garder seulement les exemples vides
rm -f testAuth.js                     # Scripts de test
rm -f testLogin.js
rm -f createUser.js
rm -f createOveyUser.js
```

### 2. Configuration de développement
```bash
# Supprimer votre configuration locale
rm -f .env                            # VOS identifiants de dev
rm -f .env.local
rm -f .env.development
```

### 3. Fichiers temporaires et logs
```bash
# Nettoyer les fichiers temporaires
rm -rf node_modules/                  # Sera réinstallé par la banque
rm -rf pms-frontend/node_modules/
rm -f *.log
rm -rf logs/
```

### 4. Fichiers Git et historique
```bash
# Optionnel : nettoyer l'historique Git si sensible
rm -rf .git/                          # Si vous ne voulez pas partager l'historique
# OU créer un nouveau repo propre
```

---

## 📝 Fichiers à CRÉER pour la banque

### 1. Fichier .env.example (template)
```bash
# Créer un template sans vos vraies données
cat > .env.example << 'EOF'
# Configuration de la base de données
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nom_de_votre_base
DB_USER=votre_utilisateur
DB_PASSWORD=votre_mot_de_passe

# Configuration serveur
PORT=3000

# Sécurité (générer une clé unique)
JWT_SECRET=votre_cle_secrete_unique_aleatoire
JWT_EXPIRES_IN=8h
EOF
```

### 2. README.md principal
```bash
# Créer un README pour la banque
cat > README.md << 'EOF'
# 🏦 PMS Bancaire - Système de Gestion des Risques

## Installation

1. Installer les dépendances
```bash
npm install
```

2. Configurer la base de données
```bash
cp .env.example .env
# Éditer .env avec vos informations
```

3. Créer la structure de la base
```bash
psql -U votre_user -d votre_base -f sql/schema.sql
```

4. Importer vos données
```bash
node scripts/importBankData.js
```

5. Créer les utilisateurs
```bash
node scripts/createBankUsers.js
```

6. Démarrer l'application
```bash
npm start
```

## Documentation

- `GUIDE_DEPLOIEMENT_BANQUE.md` - Guide complet de déploiement
- `GUIDE_MAPPING_DONNEES.md` - Comment importer vos données
- `data/README.md` - Format des fichiers CSV

## Support

[Vos informations de contact]
EOF
```

---

## 🔒 Sécurité : Vérifications finales

### Vérifier qu'il n'y a pas de données sensibles
```bash
# Rechercher des mots de passe en dur
grep -r "password" --include="*.js" --include="*.env"

# Rechercher des tokens
grep -r "token" --include="*.js" --include="*.env"

# Rechercher des clés API
grep -r "api_key\|apikey\|secret" --include="*.js" --include="*.env"
```

### Vérifier les fichiers de configuration
```bash
# Lister tous les fichiers .env
find . -name ".env*" -type f

# Vérifier qu'il n'y a que .env.example
```

---

## 📦 Package de livraison

### Structure finale à livrer
```
pms-bancaire/
├── api-gestion-bancaire/
│   ├── src/                          ✅ Code source
│   ├── sql/
│   │   └── schema.sql                ✅ Structure des tables (vide)
│   ├── scripts/
│   │   ├── importBankData.js         ✅ Script d'import
│   │   ├── assistantImport.js        ✅ Assistant
│   │   └── createBankUsers.js        ✅ Création utilisateurs
│   ├── data/
│   │   ├── exemple_clients.csv       ✅ Exemples
│   │   ├── exemple_loans.csv
│   │   └── README.md
│   ├── .env.example                  ✅ Template de config
│   ├── package.json                  ✅ Dépendances
│   ├── server.js                     ✅ Point d'entrée
│   ├── GUIDE_DEPLOIEMENT_BANQUE.md   ✅ Documentation
│   ├── GUIDE_MAPPING_DONNEES.md      ✅ Documentation
│   └── README.md                     ✅ Instructions
├── pms-frontend/
│   ├── src/                          ✅ Code source React
│   ├── public/                       ✅ Assets
│   ├── package.json                  ✅ Dépendances
│   └── README.md                     ✅ Instructions
└── README.md                         ✅ Documentation principale
```

### Fichiers à NE PAS livrer
```
❌ .env                    (vos identifiants)
❌ sql/seed.sql            (données de test)
❌ testAuth.js             (scripts de test)
❌ testLogin.js
❌ createUser.js
❌ createOveyUser.js
❌ node_modules/           (sera réinstallé)
❌ .git/                   (optionnel)
❌ *.log                   (logs de dev)
```

---

## 🚀 Commandes de préparation

### Script automatique de nettoyage
```bash
#!/bin/bash
# clean_for_delivery.sh

echo "🧹 Nettoyage pour livraison..."

# Supprimer les données de test
rm -f sql/seed.sql
rm -f testAuth.js testLogin.js createUser.js createOveyUser.js

# Supprimer les configurations de dev
rm -f .env .env.local .env.development

# Créer le template
cp .env .env.example
# Puis éditer .env.example pour remplacer les vraies valeurs par des placeholders

# Nettoyer node_modules
rm -rf node_modules/
rm -rf pms-frontend/node_modules/

# Nettoyer les logs
rm -f *.log
rm -rf logs/

echo "✅ Nettoyage terminé!"
echo "⚠️  Vérifiez manuellement .env.example"
```

### Créer l'archive de livraison
```bash
# Créer une archive propre
tar -czf pms-bancaire-livraison.tar.gz \
  --exclude=node_modules \
  --exclude=.git \
  --exclude=.env \
  --exclude=*.log \
  pms-bancaire/

# OU avec zip
zip -r pms-bancaire-livraison.zip pms-bancaire/ \
  -x "*/node_modules/*" \
  -x "*/.git/*" \
  -x "*/.env" \
  -x "*.log"
```

---

## 📋 Checklist finale

Avant de livrer, vérifiez :

- [ ] Aucun fichier .env avec vos vraies données
- [ ] Aucune donnée de test (seed.sql supprimé)
- [ ] .env.example créé avec des placeholders
- [ ] README.md principal créé
- [ ] Documentation complète (guides)
- [ ] Scripts d'import testés
- [ ] Exemples CSV fournis
- [ ] node_modules supprimés
- [ ] Logs supprimés
- [ ] Code commenté et propre
- [ ] Tests effectués sur une installation fraîche

---

## 🤝 Livraison

### Option 1 : Archive
```bash
# Envoyer l'archive
pms-bancaire-livraison.tar.gz
```

### Option 2 : Repository Git propre
```bash
# Créer un nouveau repo sans historique sensible
git init
git add .
git commit -m "Version de production pour la banque"
```

### Option 3 : Clé USB / Serveur sécurisé
- Copier l'archive sur support physique
- Ou uploader sur serveur sécurisé de la banque

---

## ⚠️ IMPORTANT

La banque verra TOUT le code source, mais :
- ✅ C'est normal et nécessaire pour la maintenance
- ✅ Ils ne verront PAS vos données de développement
- ✅ Ils ne verront PAS vos identifiants
- ✅ Ils créeront leur propre configuration
- ✅ Ils importeront leurs propres données

Le code est VOTRE propriété intellectuelle. Pensez à :
- Ajouter une licence dans le contrat
- Définir les droits d'utilisation
- Prévoir la maintenance et les mises à jour

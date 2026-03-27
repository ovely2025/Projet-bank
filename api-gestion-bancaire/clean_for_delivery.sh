#!/bin/bash

echo "╔════════════════════════════════════════════════════════╗"
echo "║   🧹 NETTOYAGE POUR LIVRAISON À LA BANQUE             ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""

# Confirmation
read -p "⚠️  Êtes-vous sûr de vouloir nettoyer pour la livraison ? (oui/non): " confirm
if [ "$confirm" != "oui" ]; then
    echo "❌ Annulé"
    exit 0
fi

echo ""
echo "🗑️  Suppression des fichiers de développement..."

# Supprimer les données de test
rm -f sql/seed.sql && echo "   ✅ sql/seed.sql supprimé"
rm -f testAuth.js && echo "   ✅ testAuth.js supprimé"
rm -f testLogin.js && echo "   ✅ testLogin.js supprimé"
rm -f createUser.js && echo "   ✅ createUser.js supprimé"
rm -f createOveyUser.js && echo "   ✅ createOveyUser.js supprimé"

# Supprimer les configurations de dev
if [ -f .env ]; then
    cp .env .env.backup
    echo "   ✅ .env sauvegardé dans .env.backup"
fi

# Créer .env.example si n'existe pas
if [ ! -f .env.example ]; then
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
    echo "   ✅ .env.example créé"
fi

rm -f .env && echo "   ✅ .env supprimé"
rm -f .env.local && echo "   ✅ .env.local supprimé (si existait)"
rm -f .env.development && echo "   ✅ .env.development supprimé (si existait)"

# Nettoyer node_modules
echo ""
echo "📦 Nettoyage des dépendances..."
rm -rf node_modules/ && echo "   ✅ node_modules/ supprimé"
rm -rf ../pms-frontend/node_modules/ && echo "   ✅ pms-frontend/node_modules/ supprimé"

# Nettoyer les logs
echo ""
echo "📄 Nettoyage des logs..."
rm -f *.log && echo "   ✅ Logs supprimés"
rm -rf logs/ && echo "   ✅ Dossier logs/ supprimé (si existait)"

# Créer README principal si n'existe pas
if [ ! -f README.md ]; then
    cat > README.md << 'EOF'
# 🏦 PMS Bancaire - Système de Gestion des Risques

Application de gestion des risques bancaires conforme aux normes prudentielles.

## 🚀 Installation Rapide

1. **Installer les dépendances**
```bash
cd api-gestion-bancaire
npm install
```

2. **Configurer la base de données**
```bash
cp .env.example .env
# Éditer .env avec vos informations
```

3. **Créer la structure de la base**
```bash
psql -U votre_user -d votre_base -f sql/schema.sql
```

4. **Importer vos données**
```bash
node scripts/importBankData.js
```

5. **Créer les utilisateurs**
```bash
node scripts/createBankUsers.js
```

6. **Démarrer le backend**
```bash
npm start
```

7. **Démarrer le frontend**
```bash
cd ../pms-frontend
npm install
npm run dev
```

## 📚 Documentation

- `GUIDE_DEPLOIEMENT_BANQUE.md` - Guide complet de déploiement en production
- `GUIDE_MAPPING_DONNEES.md` - Comment importer vos données bancaires
- `data/README.md` - Format des fichiers CSV d'import

## 🔧 Technologies

- Backend: Node.js + Express + PostgreSQL
- Frontend: React + Vite
- Architecture: Clean Architecture (DDD)

## 📞 Support

Pour toute question ou assistance, contactez le développeur.
EOF
    echo "   ✅ README.md créé"
fi

echo ""
echo "╔════════════════════════════════════════════════════════╗"
echo "║   ✅ NETTOYAGE TERMINÉ                                ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""
echo "📋 Prochaines étapes:"
echo "   1. Vérifiez que .env.example contient des placeholders"
echo "   2. Vérifiez le README.md"
echo "   3. Testez l'installation sur une machine propre"
echo "   4. Créez l'archive de livraison:"
echo ""
echo "      tar -czf pms-bancaire-livraison.tar.gz ../"
echo ""
echo "⚠️  Votre .env original est sauvegardé dans .env.backup"
echo ""

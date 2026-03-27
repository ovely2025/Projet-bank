# PMS Bancaire - Portfolio Management System

Système complet de gestion de portefeuille bancaire avec architecture Clean Architecture et Domain-Driven Design.

## 🏗️ Architecture

- **Backend**: Node.js + Express + PostgreSQL
- **Frontend**: React + Vite + React Router
- **Base de données**: PostgreSQL
- **Authentification**: JWT avec RBAC (ADMIN, USER, RISK_MANAGER)

## 📋 Fonctionnalités

- Gestion des clients et portefeuilles
- Gestion des prêts et découverts
- Extraction mensuelle des engagements (ETL)
- Calcul de scores de risque
- Audit trail complet
- Import de données CSV
- Gestion des utilisateurs avec RBAC

## 🚀 Installation

### Prérequis

- Node.js >= 16
- PostgreSQL >= 14
- npm ou yarn

### Backend

```bash
cd api-gestion-bancaire
npm install
cp .env.example .env
# Configurer les variables d'environnement dans .env
npm run dev
```

### Frontend

```bash
cd pms-frontend
npm install
npm run dev
```

### Base de données

```bash
psql -U postgres
CREATE DATABASE gestion_bancaire;
\c gestion_bancaire
\i api-gestion-bancaire/sql/schema.sql
\i api-gestion-bancaire/sql/seed.sql
```

## 📚 Documentation

- [Guide de déploiement](api-gestion-bancaire/GUIDE_DEPLOIEMENT_BANQUE.md)
- [Guide d'intégration](GUIDE_INTEGRATION_BANQUE.md)
- [Guide RBAC](api-gestion-bancaire/GUIDE_RBAC.md)
- [Guide d'utilisation](pms-frontend/GUIDE_UTILISATION.md)
- [Cahier des charges](CAHIER_DES_CHARGES_PMS_BANCAIRE.md)
- [Documentation technique](.kiro/specs/pms-bancaire-documentation/design.md)

## 🔐 Sécurité

- Authentification JWT
- Mots de passe hashés avec bcrypt
- RBAC pour contrôle d'accès
- Session expire à la fermeture du navigateur
- Audit trail de toutes les actions critiques

## 🧪 Tests

```bash
# Backend
cd api-gestion-bancaire
npm test

# Frontend
cd pms-frontend
npm test
```

## 📦 Ports

- Backend: 3000
- Frontend: 5173
- PostgreSQL: 5432

## 👥 Rôles utilisateurs

- **ADMIN**: Accès complet (extraction, import, audit, gestion utilisateurs)
- **RISK_MANAGER**: Extraction et analyse de risque
- **USER**: Consultation des clients et prêts

## 📄 Licence

Propriétaire - Tous droits réservés

## 👨‍💻 Auteur

PMS Bancaire Team

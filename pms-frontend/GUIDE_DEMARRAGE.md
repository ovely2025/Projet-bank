# 🚀 Guide de Démarrage - PMS Bancaire

## Lancement de l'application

### 1. Démarrer le Backend
```powershell
cd C:\Users\Admin.CESICES-KHOFHJB\Desktop\Bank\api-gestion-bancaire
npm start
```
Le backend démarre sur http://localhost:3000

### 2. Démarrer le Frontend
```powershell
cd C:\Users\Admin.CESICES-KHOFHJB\Desktop\Bank\pms-frontend
npm run dev
```
Le frontend démarre sur http://localhost:5173

### 3. Se connecter
- URL: http://localhost:5173
- Utilisateur: `admin`
- Mot de passe: `password123`

Ou:
- Utilisateur: `ovey`
- Mot de passe: `loveme`

## 🎨 Nouveau Design

### Ce qui a changé
✅ Design moderne avec gradients et ombres
✅ Navigation responsive avec menu hamburger
✅ Toutes les pages redesignées
✅ Couleurs cohérentes et professionnelles
✅ Animations et transitions fluides
✅ Support mobile complet

### Pages disponibles

1. **📊 Dashboard** - Vue d'ensemble des clients
2. **💰 Prêts** - Liste des prêts par client
3. **🧮 Simulation** - Calculateur de prêt
4. **📤 Extraction** - ETL mensuel
5. **⚠️ Risque** - Analyse de risque et BL32
6. **📋 Audit** - Logs système (ADMIN)
7. **📥 Import** - Import CSV (ADMIN)
8. **👥 Utilisateurs** - Gestion RBAC (ADMIN)
9. **📁 Dossier Client** - Détails complets d'un client

## 📱 Responsive

Le design s'adapte automatiquement:
- **Desktop** (> 968px): Navigation complète
- **Tablet** (768-968px): Menu hamburger
- **Mobile** (< 768px): Optimisé pour petit écran

## 🎨 Palette de couleurs

- **Bleu** (#1e40af): Actions principales
- **Vert** (#10b981): Succès, statut SAIN
- **Orange** (#f59e0b): Warning, statut RETARD
- **Rouge** (#ef4444): Erreur, statut DOUTEUX
- **Violet** (#8b5cf6): Actions secondaires

## 🔧 Dépannage

### Le frontend ne démarre pas
```powershell
cd pms-frontend
Remove-Item -Recurse -Force node_modules
npm install
npm run dev
```

### Le backend ne démarre pas
```powershell
cd api-gestion-bancaire
Remove-Item -Recurse -Force node_modules
npm install
npm start
```

### Erreur de connexion
Vérifiez que:
1. PostgreSQL est démarré
2. La base de données `gestion_bancaire` existe
3. Les credentials sont corrects (postgres/ovely)
4. Le backend est lancé sur le port 3000

### Page blanche ou erreur Vite
1. Vérifiez que vous êtes dans le bon dossier `pms-frontend`
2. Pas dans `api-gestion-bancaire/pms-frontend`
3. Relancez avec `npm run dev`

## 📚 Documentation

- `DESIGN_UPDATE.md` - Détails du nouveau design
- `README.md` - Documentation technique
- Guides dans `api-gestion-bancaire/`:
  - `GUIDE_RBAC.md` - Système de rôles
  - `GUIDE_IMPORT_WEB.md` - Import de données
  - `GUIDE_DEPLOIEMENT_BANQUE.md` - Déploiement

## 🎉 Profitez de votre nouvelle interface!

L'application est maintenant moderne, responsive et professionnelle. Tous les écrans ont été redesignés pour offrir la meilleure expérience utilisateur possible.

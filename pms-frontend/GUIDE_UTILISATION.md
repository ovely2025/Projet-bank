# 📖 Guide d'Utilisation - PMS Bancaire

## 🔐 Connexion et Déconnexion

### Se connecter
1. Ouvrez l'application: http://localhost:5173
2. Entrez vos identifiants:
   - **Admin**: `admin` / `password123`
   - **Ovey**: `ovey` / `loveme`
3. Cliquez sur "Se connecter"

### Se déconnecter
Pour permettre à une autre personne de se connecter:

1. Cliquez sur le bouton **"🚪 Déconnexion"** en haut à droite
2. Vous serez automatiquement redirigé vers la page de connexion
3. Une autre personne peut maintenant se connecter avec ses identifiants

**Important**: Toujours se déconnecter avant de quitter l'application!

## 🎨 Icônes dans l'Application

L'application utilise maintenant des icônes pour faciliter la navigation:

### Navigation principale
- 📊 **Clients** - Liste de tous les clients
- 💰 **Prêts** - Gestion des prêts
- 🧮 **Simulation** - Calculateur de prêt
- 📤 **Extraction** - ETL mensuel
- ⚠️ **Risque** - Analyse de risque
- 📋 **Audit** - Logs système (ADMIN)
- 📥 **Import** - Import CSV (ADMIN)
- 👥 **Utilisateurs** - Gestion RBAC (ADMIN)

### Boutons d'action
- 📁 **Dossier** - Voir le dossier complet d'un client
- 🚀 **Simuler** - Lancer une simulation
- 🔍 **Calculer** - Calculer le score de risque
- 📄 **Générer** - Générer un rapport
- 👁️ **Voir/Masquer** - Afficher/cacher des détails
- ✅ **Succès** - Opération réussie
- ❌ **Erreur** - Opération échouée
- ⏳ **Chargement** - Opération en cours

### Informations utilisateur
- 👤 **Nom d'utilisateur** - Affiché en haut à droite
- **Rôle** - ADMIN, RISK_MANAGER, ou USER

## 🔄 Changement d'Utilisateur

### Scénario: Passer d'un utilisateur à un autre

**Exemple**: Admin veut laisser la place à un Risk Manager

1. **Admin se déconnecte**:
   - Clic sur "🚪 Déconnexion"
   - Retour automatique à la page de login

2. **Risk Manager se connecte**:
   - Entre son nom d'utilisateur
   - Entre son mot de passe
   - Clic sur "Se connecter"

3. **Risk Manager voit son interface**:
   - Navigation adaptée à son rôle
   - Accès limité selon les permissions RBAC

## 🛡️ Sécurité

### Bonnes pratiques
- ✅ Toujours se déconnecter après utilisation
- ✅ Ne jamais partager ses identifiants
- ✅ Fermer le navigateur après déconnexion
- ✅ Utiliser des mots de passe forts

### Durée de session
- Les sessions JWT expirent après **8 heures**
- Après expiration, vous serez automatiquement déconnecté
- Vous devrez vous reconnecter

## 🎯 Navigation Rapide

### Raccourcis clavier (à venir)
- `Ctrl + D` - Dashboard
- `Ctrl + L` - Prêts
- `Ctrl + S` - Simulation
- `Ctrl + Q` - Déconnexion

### Menu mobile
Sur mobile ou tablette:
1. Cliquez sur l'icône ☰ (hamburger) en haut
2. Le menu s'ouvre
3. Sélectionnez votre page
4. Le menu se ferme automatiquement

## 📱 Responsive

L'application s'adapte à tous les écrans:
- **Desktop** (> 968px): Navigation complète
- **Tablet** (768-968px): Menu hamburger
- **Mobile** (< 768px): Interface optimisée

## 🆘 Problèmes Courants

### "Je ne peux pas me déconnecter"
- Vérifiez que vous cliquez bien sur le bouton "🚪 Déconnexion"
- Rafraîchissez la page (F5)
- Videz le cache du navigateur

### "Je suis bloqué sur une page"
- Utilisez le menu de navigation en haut
- Cliquez sur "📊 Clients" pour revenir au dashboard
- En dernier recours, déconnectez-vous et reconnectez-vous

### "Les icônes ne s'affichent pas"
- Vérifiez votre connexion internet
- Rafraîchissez la page (F5)
- Videz le cache du navigateur (Ctrl + Shift + R)

## 💡 Astuces

1. **Navigation rapide**: Utilisez les icônes pour identifier rapidement les sections
2. **Statuts colorés**: 
   - 🟢 Vert = SAIN
   - 🟠 Orange = RETARD
   - 🔴 Rouge = DOUTEUX
3. **Badges**: Les badges colorés indiquent l'état des prêts et clients
4. **Hover**: Survolez les boutons pour voir les effets visuels

## 📞 Support

Pour toute question ou problème:
1. Consultez ce guide
2. Vérifiez les autres guides dans le dossier
3. Contactez l'administrateur système

---

**Version**: 1.0
**Dernière mise à jour**: 27 Mars 2026

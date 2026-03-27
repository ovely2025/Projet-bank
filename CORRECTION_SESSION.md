# Correction - Gestion de Session

## Date: 27 Mars 2026

## Problème
Quand l'utilisateur ferme le navigateur et revient, il reste connecté et ne voit pas la page de connexion. Cela pose un problème de sécurité car n'importe qui peut accéder à l'application sans se reconnecter.

## Cause
L'authentification utilisait `localStorage` qui persiste même après la fermeture du navigateur. Les données restent stockées jusqu'à ce qu'elles soient explicitement supprimées.

## Solution
Remplacement de `localStorage` par `sessionStorage` dans tous les fichiers d'authentification.

### Différence entre localStorage et sessionStorage

| Caractéristique | localStorage | sessionStorage |
|----------------|--------------|----------------|
| **Durée de vie** | Permanent (jusqu'à suppression manuelle) | Expire à la fermeture du navigateur |
| **Portée** | Tous les onglets du même domaine | Un seul onglet |
| **Sécurité** | Moins sécurisé (persiste) | Plus sécurisé (session temporaire) |

## Fichiers Modifiés

### 1. `pms-frontend/src/context/AuthContext.jsx`
```javascript
// AVANT (localStorage)
const token = localStorage.getItem('token');
localStorage.setItem('token', data.token);
localStorage.clear();

// APRÈS (sessionStorage)
const token = sessionStorage.getItem('token');
sessionStorage.setItem('token', data.token);
sessionStorage.clear();
```

### 2. `pms-frontend/src/api/axios.js`
```javascript
// AVANT
const token = localStorage.getItem('token');

// APRÈS
const token = sessionStorage.getItem('token');
```

## Comportement Après Correction

### ✅ Ce qui fonctionne maintenant:
1. **Connexion normale** - L'utilisateur se connecte avec username/password
2. **Navigation dans l'application** - Toutes les pages fonctionnent normalement
3. **Déconnexion manuelle** - Le bouton "🚪 Déconnexion" fonctionne
4. **Fermeture du navigateur** - La session expire automatiquement
5. **Réouverture du navigateur** - L'utilisateur voit la page de connexion

### 🔒 Sécurité Améliorée:
- La session expire automatiquement à la fermeture du navigateur
- Pas besoin de se déconnecter manuellement (mais c'est toujours possible)
- Chaque onglet a sa propre session indépendante
- Protection contre l'accès non autorisé sur un ordinateur partagé

## Test de la Correction

### Scénario 1: Fermeture du navigateur
1. Se connecter à l'application
2. Naviguer dans quelques pages
3. Fermer complètement le navigateur (tous les onglets)
4. Rouvrir le navigateur et aller sur http://localhost:5173
5. ✅ **Résultat attendu**: Page de connexion affichée

### Scénario 2: Fermeture d'un onglet
1. Se connecter à l'application
2. Ouvrir un nouvel onglet avec la même URL
3. Fermer le premier onglet
4. ✅ **Résultat attendu**: Le deuxième onglet nécessite une nouvelle connexion

### Scénario 3: Déconnexion manuelle
1. Se connecter à l'application
2. Cliquer sur "🚪 Déconnexion"
3. ✅ **Résultat attendu**: Redirection vers la page de connexion

## Notes Importantes

### Pour les Utilisateurs:
- Vous devrez vous reconnecter à chaque fois que vous fermez le navigateur
- C'est normal et c'est pour votre sécurité
- Si vous voulez rester connecté, ne fermez pas le navigateur

### Pour les Développeurs:
- `sessionStorage` est automatiquement vidé par le navigateur
- Pas besoin de code supplémentaire pour gérer l'expiration
- Compatible avec tous les navigateurs modernes
- Les données sont isolées par onglet

## Migration des Données Existantes

Si des utilisateurs ont déjà des tokens dans `localStorage`, ils devront:
1. Se déconnecter manuellement une fois
2. Ou fermer et rouvrir le navigateur
3. Se reconnecter normalement

Le `localStorage` existant ne sera pas utilisé et restera inactif.

## Commandes pour Tester

```bash
# Démarrer le frontend
cd pms-frontend
npm run dev

# Démarrer le backend (dans un autre terminal)
cd api-gestion-bancaire
node server.js
```

Puis tester les scénarios ci-dessus dans le navigateur.

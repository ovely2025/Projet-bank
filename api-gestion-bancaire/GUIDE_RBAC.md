# 🔐 Guide RBAC - Gestion des Rôles et Accès

## Qu'est-ce que le RBAC ?

**RBAC** = Role-Based Access Control (Contrôle d'Accès Basé sur les Rôles)

C'est un système qui contrôle qui peut faire quoi dans l'application en fonction de leur rôle.

---

## 🎭 Les 3 Rôles Actuels

### 1. ADMIN (Administrateur)
**Accès complet** - Peut tout faire :
- ✅ Voir tous les clients
- ✅ Gérer les prêts
- ✅ Faire des simulations
- ✅ Extraire les données mensuelles
- ✅ Analyser les risques
- ✅ Consulter l'audit
- ✅ Importer des données
- ✅ **Créer/Modifier/Supprimer des utilisateurs**

### 2. RISK_MANAGER (Gestionnaire de Risques)
**Accès aux risques et extractions** :
- ✅ Voir tous les clients
- ✅ Gérer les prêts
- ✅ Faire des simulations
- ✅ Extraire les données mensuelles
- ✅ Analyser les risques
- ❌ Pas d'accès à l'audit
- ❌ Pas d'import de données
- ❌ Pas de gestion des utilisateurs

### 3. USER (Utilisateur Standard)
**Accès en consultation** :
- ✅ Voir tous les clients
- ✅ Consulter les prêts
- ✅ Faire des simulations
- ❌ Pas d'extraction de données
- ❌ Pas d'analyse de risques
- ❌ Pas d'accès à l'audit
- ❌ Pas d'import de données
- ❌ Pas de gestion des utilisateurs

---

## 🔑 Comment ça fonctionne ?

### 1. Connexion (Login)

```
Utilisateur entre: username + password
         ↓
Backend vérifie dans la base de données
         ↓
Si correct: Génère un TOKEN JWT
         ↓
Token contient: { id, username, role }
         ↓
Frontend stocke le token
```

### 2. Token JWT (JSON Web Token)

**Exemple de token :**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwidXNlcm5hbWUiOiJhZG1pbiIsInJvbGUiOiJBRE1JTiJ9.xxxxx
```

**Décodé, il contient :**
```json
{
  "id": 1,
  "username": "admin",
  "role": "ADMIN",
  "iat": 1234567890,
  "exp": 1234596690
}
```

### 3. Vérification des Accès

**À chaque requête :**
```
Frontend envoie: Token dans le header Authorization
         ↓
Backend décode le token
         ↓
Vérifie le rôle
         ↓
Autorise ou Refuse l'accès
```

---

## 🛡️ Middleware d'Authentification

### authenticate (Vérifier si connecté)

```javascript
// Vérifie que l'utilisateur est connecté
app.use('/api/clients', authenticate, clientRoutes);
```

### authorize (Vérifier le rôle)

```javascript
// Seuls ADMIN et RISK_MANAGER peuvent accéder
app.use('/api/extract', authenticate, authorize('ADMIN', 'RISK_MANAGER'), extractionRoutes);

// Seul ADMIN peut accéder
app.use('/api/audit', authenticate, authorize('ADMIN'), auditRoutes);
```

---

## 📊 Matrice des Accès Actuels

| Fonctionnalité | ADMIN | RISK_MANAGER | USER |
|----------------|-------|--------------|------|
| Voir clients | ✅ | ✅ | ✅ |
| Voir prêts | ✅ | ✅ | ✅ |
| Simuler prêt | ✅ | ✅ | ✅ |
| Extraction mensuelle | ✅ | ✅ | ❌ |
| Analyse risques | ✅ | ✅ | ❌ |
| Audit | ✅ | ❌ | ❌ |
| Import données | ✅ | ❌ | ❌ |
| Gestion utilisateurs | ✅ | ❌ | ❌ |

---

## 🔧 Code Technique

### 1. Middleware authenticate

```javascript
// src/infrastructure/web/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Non authentifié' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, username, role }
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token invalide' });
  }
}
```

### 2. Middleware authorize

```javascript
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Non authentifié' });
    }
    
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Accès refusé' });
    }
    
    next();
  };
}
```

### 3. Génération du Token (Login)

```javascript
// Lors du login
const token = jwt.sign(
  { 
    id: user.id, 
    username: user.username, 
    role: user.role 
  },
  process.env.JWT_SECRET,
  { expiresIn: '8h' }
);
```

---

## 🎯 Avantages du RBAC

✅ **Sécurité** - Chaque utilisateur n'a accès qu'à ce dont il a besoin
✅ **Simplicité** - Facile à comprendre et à gérer
✅ **Flexibilité** - Facile d'ajouter de nouveaux rôles
✅ **Audit** - On sait qui a fait quoi
✅ **Scalabilité** - Fonctionne pour 10 ou 10,000 utilisateurs

---

## 🆕 Prochaine Étape : Interface de Gestion

Nous allons créer une interface pour que l'ADMIN puisse :
- Voir tous les utilisateurs
- Créer de nouveaux utilisateurs
- Modifier les rôles
- Désactiver des utilisateurs
- Réinitialiser les mots de passe

---

## 🔒 Sécurité Supplémentaire (Optionnel)

### Permissions Granulaires

Au lieu de juste 3 rôles, on peut avoir des permissions spécifiques :

```javascript
const permissions = {
  ADMIN: ['*'], // Tout
  RISK_MANAGER: [
    'clients:read',
    'loans:read',
    'loans:write',
    'risk:read',
    'extraction:execute'
  ],
  USER: [
    'clients:read',
    'loans:read',
    'simulate:execute'
  ]
};
```

### Refresh Tokens

Pour plus de sécurité, utiliser des tokens de courte durée (15 min) + refresh token :

```javascript
// Access token: 15 minutes
// Refresh token: 7 jours
```

### Limitation de Tentatives

Bloquer après 5 tentatives de connexion échouées :

```javascript
if (failedAttempts >= 5) {
  return res.status(429).json({ 
    error: 'Compte temporairement bloqué' 
  });
}
```

---

## 📝 Résumé

Votre application utilise déjà un système RBAC robuste avec :
- 3 rôles (ADMIN, RISK_MANAGER, USER)
- Authentification JWT
- Middleware de vérification
- Contrôle d'accès par route

Maintenant, nous allons créer l'interface pour que l'ADMIN puisse gérer tout ça facilement !

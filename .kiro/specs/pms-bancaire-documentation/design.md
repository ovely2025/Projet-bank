# Design Document: PMS Bancaire - Portfolio Management System

## Overview

Le PMS Bancaire est un système complet de gestion de portefeuille bancaire développé avec une architecture full-stack moderne. Le système permet aux institutions bancaires de gérer leurs clients, prêts, découverts, engagements mensuels, et d'effectuer des analyses de risque avec un contrôle d'accès basé sur les rôles (RBAC).

Le système est construit avec une architecture Clean Architecture et Domain-Driven Design (DDD) au backend, garantissant une séparation claire des responsabilités et une maintenabilité optimale. Le frontend offre une interface utilisateur moderne et réactive pour les opérations quotidiennes.

**Technologies principales:**
- Backend: Node.js, Express, PostgreSQL, JWT
- Frontend: React, Vite, React Router
- Architecture: Clean Architecture, DDD, RESTful API

## Architecture

### Architecture Globale du Système

```mermaid
graph TB
    subgraph "Frontend Layer"
        UI[React SPA]
        Router[React Router]
        Auth[Auth Context]
    end
    
    subgraph "API Layer"
        API[Express REST API]
        Middleware[Auth Middleware]
        Controllers[Controllers]
    end
    
    subgraph "Application Layer"
        UseCases[Use Cases]
    end
    
    subgraph "Domain Layer"
        Entities[Domain Entities]
        Services[Domain Services]
        Repos[Repository Interfaces]
    end
    
    subgraph "Infrastructure Layer"
        RepoImpl[Repository Implementations]
        DB[(PostgreSQL)]
        Logger[Audit Logger]
    end
    
    UI --> Router
    Router --> Auth
    UI --> API
    API --> Middleware
    Middleware --> Controllers
    Controllers --> UseCases
    UseCases --> Services
    UseCases --> Repos
    Services --> Entities
    Repos --> RepoImpl
    RepoImpl --> DB
    Controllers --> Logger
    Logger --> DB
```

### Architecture Backend (Clean Architecture)

```mermaid
graph LR
    subgraph "Presentation"
        Routes[Routes]
        Controllers[Controllers]
        Middleware[Middleware]
    end
    
    subgraph "Application"
        UC1[GetLoanDetailsUseCase]
        UC2[SimulateLoanUseCase]
        UC3[ExtractMonthlyCommitmentsUseCase]
        UC4[GetRiskScoreUseCase]
    end
    
    subgraph "Domain"
        E1[Client Entity]
        E2[Loan Entity]
        E3[Overdraft Entity]
        E4[Commitment Entity]
        IR[Repository Interfaces]
    end
    
    subgraph "Infrastructure"
        Postgres[PostgreSQL Repositories]
        Pool[Connection Pool]
        DB[(Database)]
    end
    
    Routes --> Controllers
    Controllers --> UC1
    Controllers --> UC2
    Controllers --> UC3
    Controllers --> UC4
    UC1 --> IR
    UC2 --> E2
    UC3 --> IR
    UC4 --> IR
    IR --> Postgres
    Postgres --> Pool
    Pool --> DB
```

### Flux d'Authentification

```mermaid
sequenceDiagram
    participant User as Utilisateur
    participant UI as Frontend
    participant API as API Backend
    participant Auth as AuthController
    participant DB as PostgreSQL
    
    User->>UI: Saisie credentials
    UI->>API: POST /api/auth/login
    API->>Auth: login(username, password)
    Auth->>DB: findByUsername()
    DB-->>Auth: user data
    Auth->>Auth: bcrypt.compare(password)
    Auth->>Auth: jwt.sign(payload)
    Auth-->>API: {token, user}
    API-->>UI: JWT Token
    UI->>UI: sessionStorage.setItem('token')
    UI-->>User: Redirection Dashboard
```


### Flux d'Extraction Mensuelle (ETL)

```mermaid
sequenceDiagram
    participant User as ADMIN/RISK_MANAGER
    participant UI as Frontend
    participant API as API Backend
    participant UC as ExtractMonthlyCommitmentsUseCase
    participant LoanRepo as LoanRepository
    participant ODRepo as OverdraftRepository
    participant CommitRepo as CommitmentRepository
    participant Audit as AuditRepository
    participant DB as PostgreSQL
    
    User->>UI: Sélectionne mois (YYYY-MM)
    UI->>API: POST /api/extract/monthly
    API->>API: authenticate + authorize
    API->>UC: execute(mois)
    
    Note over UC: EXTRACT Phase
    UC->>LoanRepo: findActiveByMonth(mois)
    LoanRepo->>DB: SELECT loans WHERE...
    DB-->>LoanRepo: loans[]
    LoanRepo-->>UC: loans[]
    
    UC->>ODRepo: findActiveByMonth(mois)
    ODRepo->>DB: SELECT overdrafts WHERE...
    DB-->>ODRepo: overdrafts[]
    ODRepo-->>UC: overdrafts[]
    
    Note over UC: TRANSFORM Phase
    UC->>UC: Agrégation par client_id
    UC->>UC: Calcul exposition totale
    UC->>UC: Détermination statut dominant
    UC->>UC: Calcul provision
    
    Note over UC: LOAD Phase
    loop Pour chaque client
        UC->>CommitRepo: upsert(commitment)
        CommitRepo->>DB: INSERT ... ON CONFLICT UPDATE
    end
    
    UC->>Audit: log(action, details)
    Audit->>DB: INSERT INTO audit_log
    
    UC-->>API: {mois, clients_traites, statut}
    API-->>UI: Résultat extraction
    UI-->>User: Affichage résultats
```


### Flux de Calcul de Score de Risque

```mermaid
sequenceDiagram
    participant User as Utilisateur
    participant UI as Frontend
    participant API as API Backend
    participant UC as GetRiskScoreUseCase
    participant CommitRepo as CommitmentRepository
    participant RiskRepo as RiskRepository
    participant DB as PostgreSQL
    
    User->>UI: Demande score risque (client, mois)
    UI->>API: GET /api/risk/score?clientId=X&mois=YYYY-MM
    API->>API: authenticate
    API->>UC: execute(clientId, mois)
    
    UC->>CommitRepo: findByClientAndMois(clientId, mois)
    CommitRepo->>DB: SELECT * FROM commitments WHERE...
    DB-->>CommitRepo: commitment
    CommitRepo-->>UC: commitment
    
    alt Engagement trouvé
        UC->>UC: _calculerScore(commitment)
        Note over UC: SAIN=100, RETARD=60, DOUTEUX=20
        UC->>RiskRepo: upsert({commitmentId, score, criteres})
        RiskRepo->>DB: INSERT INTO risk_score
        UC-->>API: {clientId, mois, score, statut, provision}
        API-->>UI: Score de risque
        UI-->>User: Affichage score
    else Engagement non trouvé
        UC-->>API: NotFoundError
        API-->>UI: 404 Error
        UI-->>User: Message d'erreur
    end
```

## Components and Interfaces

### Backend Components

#### 1. Domain Layer

**Purpose**: Contient la logique métier pure, indépendante de toute infrastructure


**Entities**:

```javascript
class Client {
  constructor({ id, nom, segment })
  // Représente un client bancaire
}

class Loan {
  constructor({ id, client_id, montant, taux_annuel, duree_mois, date_debut, capital_restant, jours_retard, statut })
  
  static calculerMensualite(montant, tauxAnnuel, dureeMois): number
  // Formule PMT: M = P * r * (1+r)^n / ((1+r)^n - 1)
  
  static determinerStatut(joursRetard): string
  // SAIN (< 30j), RETARD (30-89j), DOUTEUX (≥ 90j)
}

class Overdraft {
  constructor({ id, client_id, account_id, montant_autorise, montant_utilise, date_debut, date_fin, jours_depassement, statut })
  
  static determinerStatut(joursDepassement, montantUtilise, montantAutorise): string
  // Détermine le statut du découvert
}

class Commitment {
  constructor({ id, client_id, mois, exposition, provision, statut, score_risque })
  
  static statutDominant(statuts): string
  // Retourne le pire statut: DOUTEUX > RETARD > SAIN
  
  static calculerProvision(exposition, statut): number
  // SAIN: 1%, RETARD: 20%, DOUTEUX: 50%
}

class Period {
  constructor(mois)
  // Représente une période mensuelle (YYYY-MM)
}
```

**Repository Interfaces**:

```javascript
interface IClientRepository {
  findAll(): Promise<Client[]>
  findById(id): Promise<Client>
  count(): Promise<number>
}

interface ILoanRepository {
  findByClientId(clientId): Promise<Loan[]>
  findById(id): Promise<Loan>
  findActiveByMonth(mois): Promise<Loan[]>
  findAll(): Promise<Loan[]>
}


interface IOverdraftRepository {
  findByClientId(clientId): Promise<Overdraft[]>
  findActiveByMonth(mois): Promise<Overdraft[]>
}

interface ICommitmentRepository {
  upsert(commitment): Promise<void>
  findByMois(mois): Promise<Commitment[]>
  findByClientAndMois(clientId, mois): Promise<Commitment>
}

interface IRiskRepository {
  upsert(riskScore): Promise<void>
}

interface IAuditRepository {
  log(entry): Promise<void>
  findAll(filters): Promise<AuditLog[]>
}

interface IUserRepository {
  findByUsername(username): Promise<User>
  create(user): Promise<User>
  findAll(): Promise<User[]>
  updateRole(userId, role): Promise<void>
  delete(userId): Promise<void>
}
```

**Use Cases**:

```javascript
class GetLoanDetailsUseCase {
  constructor(loanRepository)
  
  async execute(loanId): Promise<LoanDetails>
  // Récupère les détails d'un prêt avec son échéancier
}

class SimulateLoanUseCase {
  async execute(montant, tauxAnnuel, dureeMois): Promise<SimulationResult>
  // Simule un prêt et génère l'échéancier complet
  // Retourne: mensualite, cout_total, interets_totaux, echeancier[]
}

class ExtractMonthlyCommitmentsUseCase {
  constructor(loanRepository, overdraftRepository, commitmentRepository, auditRepository)
  
  async execute(mois): Promise<ExtractionResult>
  // ETL: Extract → Transform → Load
  // 1. Extract: Récupère prêts et découverts actifs
  // 2. Transform: Agrège par client, calcule exposition et provision
  // 3. Load: Upsert dans commitments (idempotent)
  
  async getByMois(mois): Promise<Commitment[]>
  // Récupère les engagements d'un mois
}


class GetRiskScoreUseCase {
  constructor(commitmentRepository, riskRepository)
  
  async execute(clientId, mois): Promise<RiskScore>
  // Calcule le score de risque basé sur le statut
  // SAIN: 100, RETARD: 60, DOUTEUX: 20
  
  _calculerScore(commitment): number
  // Logique de calcul du score
}

class GetClientLoansUseCase {
  constructor(clientRepository, loanRepository)
  
  async execute(clientId): Promise<ClientLoans>
  // Récupère tous les prêts d'un client
}

class GetClientOverdraftUseCase {
  constructor(clientRepository, overdraftRepository)
  
  async execute(clientId): Promise<Overdraft[]>
  // Récupère les découverts d'un client
}
```

**Responsibilities**:
- Encapsulation de la logique métier
- Validation des règles métier
- Calculs financiers (mensualités, provisions, scores)
- Orchestration des opérations complexes (ETL)
- Indépendance vis-à-vis de l'infrastructure

#### 2. Infrastructure Layer

**Purpose**: Implémentation concrète des interfaces, accès aux données, logging

**Repository Implementations**:

```javascript
class ClientRepositoryPostgres implements IClientRepository {
  constructor(pool)
  
  async findAll(): Promise<Client[]>
  async findById(id): Promise<Client>
  async count(): Promise<number>
}

class LoanRepositoryPostgres implements ILoanRepository {
  constructor(pool)
  
  async findByClientId(clientId): Promise<Loan[]>
  async findById(id): Promise<Loan>
  async findActiveByMonth(mois): Promise<Loan[]>
  async findAll(): Promise<Loan[]>
  async create(loan): Promise<Loan>
}


class CommitmentRepositoryPostgres implements ICommitmentRepository {
  constructor(pool)
  
  async upsert(commitment): Promise<void>
  // INSERT ... ON CONFLICT (client_id, mois) DO UPDATE
  
  async findByMois(mois): Promise<Commitment[]>
  async findByClientAndMois(clientId, mois): Promise<Commitment>
}

class AuditRepositoryPostgres implements IAuditRepository {
  constructor(pool)
  
  async log(entry): Promise<void>
  async findAll(filters): Promise<AuditLog[]>
}

class UserRepositoryPostgres implements IUserRepository {
  constructor(pool)
  
  async findByUsername(username): Promise<User>
  async create(user): Promise<User>
  async findAll(): Promise<User[]>
  async updateRole(userId, role): Promise<void>
  async delete(userId): Promise<void>
}
```

**Controllers**:

```javascript
class AuthController {
  constructor(userRepository, auditRepository)
  
  async login(req, res)
  // 1. Valide credentials
  // 2. Vérifie password avec bcrypt
  // 3. Génère JWT token
  // 4. Log l'action dans audit
  // 5. Retourne {token, user}
}

class ClientController {
  constructor(clientRepository, loanRepository, overdraftRepository)
  
  async getAllClients(req, res)
  async getClientById(req, res)
  async getClientCount(req, res)
  async getClientLoans(req, res)
  async getClientOverdrafts(req, res)
}

class LoanController {
  constructor(getLoanDetailsUseCase, simulateLoanUseCase)
  
  async getLoanDetails(req, res)
  async simulateLoan(req, res)
  async getAllLoans(req, res)
}


class ExtractionController {
  constructor(extractMonthlyCommitmentsUseCase)
  
  async extractMonth(req, res)
  // POST /api/extract/monthly
  // Body: {mois: "YYYY-MM"}
  
  async getExtractionByMonth(req, res)
  // GET /api/extract/monthly/:mois
}

class RiskController {
  constructor(getRiskScoreUseCase, reportRepository)
  
  async getRiskScore(req, res)
  // GET /api/risk/score?clientId=X&mois=YYYY-MM
  
  async getClassContagion(req, res)
  // GET /api/risk/class-contagion?mois=YYYY-MM
}

class ImportController {
  constructor(clientRepo, loanRepo, accountRepo, overdraftRepo, auditRepo)
  
  async importClients(req, res)
  async importLoans(req, res)
  async importAccounts(req, res)
  async importOverdrafts(req, res)
  // Import CSV avec validation et logging
}
```

**Middleware**:

```javascript
function authenticate(req, res, next) {
  // 1. Extrait token du header Authorization
  // 2. Vérifie et décode JWT
  // 3. Attache user à req.user
  // 4. Continue ou retourne 401
}

function authorize(...roles) {
  return (req, res, next) => {
    // Vérifie si req.user.role est dans roles autorisés
    // Continue ou retourne 403
  }
}
```

**Responsibilities**:
- Accès aux données PostgreSQL
- Gestion des connexions (pool)
- Transformation données DB ↔ Domain entities
- Logging et audit trail
- Gestion des erreurs HTTP
- Validation des entrées utilisateur

#### 3. Presentation Layer (API Routes)

**Purpose**: Exposition des endpoints REST, routage, middleware


**API Routes**:

```javascript
// Routes publiques
POST   /api/auth/login
// Body: {username, password}
// Response: {token, user: {id, username, role}}

// Routes protégées (authenticate middleware)
GET    /api/clients
GET    /api/clients/count
GET    /api/clients/:id
GET    /api/clients/:id/loans
GET    /api/clients/:id/overdrafts

GET    /api/loans
GET    /api/loans/:id
POST   /api/loans/simulate
// Body: {montant, taux_annuel, duree_mois}

// Routes ADMIN + RISK_MANAGER
POST   /api/extract/monthly
// Body: {mois: "YYYY-MM"}
GET    /api/extract/monthly/:mois

// Routes authentifiées
GET    /api/risk/score?clientId=X&mois=YYYY-MM
GET    /api/risk/class-contagion?mois=YYYY-MM

// Routes ADMIN uniquement
GET    /api/audit
POST   /api/admin/import/clients
POST   /api/admin/import/loans
POST   /api/admin/import/accounts
POST   /api/admin/import/overdrafts
GET    /api/admin/users
POST   /api/admin/users
PUT    /api/admin/users/:id/role
DELETE /api/admin/users/:id
```

**Responsibilities**:
- Définition des routes HTTP
- Application des middlewares (auth, RBAC)
- Délégation aux controllers
- Gestion CORS

### Frontend Components

#### 1. Authentication & Context

**Purpose**: Gestion de l'authentification et du state global


**AuthContext**:

```javascript
const AuthContext = createContext()

function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  
  useEffect(() => {
    // Récupère token et user depuis sessionStorage au chargement
    const token = sessionStorage.getItem('token')
    const userData = sessionStorage.getItem('user')
    if (token && userData) {
      setUser(JSON.parse(userData))
    }
  }, [])
  
  const login = async (username, password) => {
    // POST /api/auth/login
    // Stocke token et user dans sessionStorage
    // Met à jour state user
  }
  
  const logout = () => {
    // Supprime token et user de sessionStorage
    // Reset state user
  }
  
  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

function useAuth() {
  return useContext(AuthContext)
}
```

**Responsibilities**:
- Gestion du state d'authentification
- Persistance dans sessionStorage (expire à la fermeture du navigateur)
- Fourniture des fonctions login/logout
- Accès au user courant dans toute l'application

#### 2. Layout Component

**Purpose**: Structure commune de l'application (navigation, footer)

**Interface**:

```javascript
function Layout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  
  const handleLogout = () => {
    logout()
    navigate('/login')
  }
  
  const isActive = (path) => location.pathname === path
  
  // Render: navbar + main content + footer
}
```


**Features**:
- Logo "PMS Bancaire" (box bleu + texte)
- Navigation links avec active state
- Menu hamburger responsive
- Affichage username
- Bouton déconnexion
- Footer informatif
- Liens conditionnels selon rôle (ADMIN voit Audit, Import, Users)

**Responsibilities**:
- Structure visuelle commune
- Navigation entre pages
- Affichage conditionnel selon rôle
- Responsive design (mobile/desktop)

#### 3. Page Components

**Login Page**:

```javascript
function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await login(username, password)
      navigate('/dashboard')
    } catch (err) {
      setError('Identifiants invalides')
    }
  }
  
  // Render: formulaire de connexion
}
```

**Dashboard Page**:

```javascript
function Dashboard() {
  const [clients, setClients] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  
  useEffect(() => {
    // Charge clients et count
    Promise.all([
      api.get('/clients'),
      api.get('/clients/count')
    ]).then(([clientsRes, countRes]) => {
      setClients(clientsRes.data)
      setTotal(countRes.data.total)
      setLoading(false)
    })
  }, [])
  
  // Render: tableau des clients avec actions
}
```


**ClientDetail Page**:

```javascript
function ClientDetail() {
  const { id } = useParams()
  const [client, setClient] = useState(null)
  const [loans, setLoans] = useState([])
  const [overdrafts, setOverdrafts] = useState([])
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    // Charge client, loans, overdrafts
    Promise.all([
      api.get(`/clients/${id}`),
      api.get(`/clients/${id}/loans`),
      api.get(`/clients/${id}/overdrafts`)
    ]).then(([clientRes, loansRes, odRes]) => {
      setClient(clientRes.data)
      setLoans(loansRes.data)
      setOverdrafts(odRes.data)
      setLoading(false)
    })
  }, [id])
  
  // Render: détails client + prêts + découverts
}
```

**Loans Page**:

```javascript
function Loans() {
  const [loans, setLoans] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  
  useEffect(() => {
    api.get('/loans').then(res => {
      setLoans(res.data)
      setLoading(false)
    })
  }, [])
  
  // Render: tableau de tous les prêts avec filtres
}
```

**Simulate Page**:

```javascript
function Simulate() {
  const [montant, setMontant] = useState('')
  const [taux, setTaux] = useState('')
  const [duree, setDuree] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  
  const handleSimulate = async () => {
    setLoading(true)
    const res = await api.post('/loans/simulate', {
      montant: parseFloat(montant),
      taux_annuel: parseFloat(taux) / 100,
      duree_mois: parseInt(duree)
    })
    setResult(res.data)
    setLoading(false)
  }
  
  // Render: formulaire + résultats + échéancier
}
```


**Extraction Page** (ADMIN/RISK_MANAGER):

```javascript
function Extraction() {
  const [mois, setMois] = useState('')
  const [result, setResult] = useState(null)
  const [commitments, setCommitments] = useState([])
  const [loading, setLoading] = useState(false)
  
  const handleExtract = async () => {
    setLoading(true)
    const res = await api.post('/extract/monthly', { mois })
    setResult(res.data)
    // Recharge les engagements du mois
    const commitsRes = await api.get(`/extract/monthly/${mois}`)
    setCommitments(commitsRes.data)
    setLoading(false)
  }
  
  // Render: sélecteur de mois + bouton extraction + résultats
}
```

**Risk Page**:

```javascript
function Risk() {
  const [clientId, setClientId] = useState('')
  const [mois, setMois] = useState('')
  const [riskData, setRiskData] = useState(null)
  const [contagion, setContagion] = useState(null)
  const [loading, setLoading] = useState(false)
  
  const handleGetRiskScore = async () => {
    setLoading(true)
    const res = await api.get(`/risk/score?clientId=${clientId}&mois=${mois}`)
    setRiskData(res.data)
    setLoading(false)
  }
  
  const handleGetContagion = async () => {
    setLoading(true)
    const res = await api.get(`/risk/class-contagion?mois=${mois}`)
    setContagion(res.data)
    setLoading(false)
  }
  
  // Render: formulaires + résultats risque + contagion
}
```

**Audit Page** (ADMIN):

```javascript
function Audit() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    api.get('/audit').then(res => {
      setLogs(res.data)
      setLoading(false)
    })
  }, [])
  
  // Render: tableau des logs d'audit
}
```


**ImportData Page** (ADMIN):

```javascript
function ImportData() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [importType, setImportType] = useState('clients')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  
  const handleImport = async () => {
    setLoading(true)
    const formData = new FormData()
    formData.append('file', selectedFile)
    
    const res = await api.post(`/admin/import/${importType}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    setResult(res.data)
    setLoading(false)
  }
  
  // Render: sélecteur de type + upload fichier + résultats
}
```

**Users Page** (ADMIN):

```javascript
function Users() {
  const [users, setUsers] = useState([])
  const [newUser, setNewUser] = useState({ username: '', password: '', role: 'USER' })
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    loadUsers()
  }, [])
  
  const loadUsers = async () => {
    const res = await api.get('/admin/users')
    setUsers(res.data)
    setLoading(false)
  }
  
  const handleCreateUser = async () => {
    await api.post('/admin/users', newUser)
    loadUsers()
  }
  
  const handleUpdateRole = async (userId, role) => {
    await api.put(`/admin/users/${userId}/role`, { role })
    loadUsers()
  }
  
  const handleDeleteUser = async (userId) => {
    await api.delete(`/admin/users/${userId}`)
    loadUsers()
  }
  
  // Render: liste users + formulaire création + actions
}
```

**Responsibilities**:
- Affichage des données
- Gestion des formulaires
- Appels API
- Gestion du loading state
- Affichage des erreurs
- Navigation entre pages

## Data Models


### Database Schema

```mermaid
erDiagram
    clients ||--o{ loans : "has"
    clients ||--o{ accounts : "has"
    clients ||--o{ overdrafts : "has"
    clients ||--o{ commitments : "has"
    accounts ||--o{ overdrafts : "linked to"
    loans ||--o{ loan_schedules : "has"
    commitments ||--o{ risk_score : "has"
    
    clients {
        serial id PK
        varchar nom
        varchar segment
    }
    
    users {
        serial id PK
        varchar username UK
        varchar password_hash
        varchar role
    }
    
    loans {
        serial id PK
        integer client_id FK
        numeric montant
        numeric taux_annuel
        integer duree_mois
        date date_debut
        numeric capital_restant
        integer jours_retard
        varchar statut
    }
    
    loan_schedules {
        serial id PK
        integer loan_id FK
        integer num_echeance
        date date_echeance
        numeric montant_total
        numeric capital
        numeric interets
        numeric capital_restant
        varchar statut
    }
    
    accounts {
        serial id PK
        integer client_id FK
        varchar numero UK
        numeric solde
        varchar devise
    }
    
    overdrafts {
        serial id PK
        integer client_id FK
        integer account_id FK
        numeric montant_autorise
        numeric montant_utilise
        date date_debut
        date date_fin
        integer jours_depassement
        varchar statut
    }
    
    commitments {
        serial id PK
        integer client_id FK
        varchar mois
        numeric exposition
        numeric provision
        varchar statut
        numeric score_risque
    }
    
    risk_score {
        serial id PK
        integer commitment_id FK
        numeric score
        jsonb criteres
        timestamp created_at
    }
    
    audit_log {
        serial id PK
        varchar action
        varchar ressource
        varchar utilisateur
        jsonb details
        timestamp created_at
    }
```

### Model: Client

```typescript
interface Client {
  id: number
  nom: string
  segment: 'PARTICULIER' | 'ENTREPRISE' | 'PME'
}
```

**Validation Rules**:
- `nom` doit être non vide (max 100 caractères)
- `segment` doit être une valeur valide

### Model: User

```typescript
interface User {
  id: number
  username: string
  password_hash: string
  role: 'ADMIN' | 'USER' | 'RISK_MANAGER'
}
```

**Validation Rules**:
- `username` doit être unique (max 50 caractères)
- `password` doit être hashé avec bcrypt (cost factor 10)
- `role` doit être une valeur valide

### Model: Loan

```typescript
interface Loan {
  id: number
  client_id: number
  montant: number
  taux_annuel: number
  duree_mois: number
  date_debut: Date
  capital_restant: number
  jours_retard: number
  statut: 'SAIN' | 'RETARD' | 'DOUTEUX'
}
```


**Validation Rules**:
- `montant` > 0
- `taux_annuel` >= 0 (décimal, ex: 0.05 pour 5%)
- `duree_mois` > 0
- `date_debut` doit être une date valide
- `capital_restant` >= 0
- `jours_retard` >= 0
- `statut` calculé automatiquement:
  - SAIN: jours_retard < 30
  - RETARD: 30 <= jours_retard < 90
  - DOUTEUX: jours_retard >= 90

### Model: LoanSchedule

```typescript
interface LoanSchedule {
  id: number
  loan_id: number
  num_echeance: number
  date_echeance: Date
  montant_total: number
  capital: number
  interets: number
  capital_restant: number
  statut: 'EN_ATTENTE' | 'PAYE' | 'RETARD'
}
```

**Validation Rules**:
- `num_echeance` > 0
- `montant_total` = `capital` + `interets`
- `capital` >= 0
- `interets` >= 0
- `capital_restant` >= 0

### Model: Account

```typescript
interface Account {
  id: number
  client_id: number
  numero: string
  solde: number
  devise: string
}
```

**Validation Rules**:
- `numero` doit être unique (max 20 caractères)
- `devise` par défaut 'XOF'

### Model: Overdraft

```typescript
interface Overdraft {
  id: number
  client_id: number
  account_id: number
  montant_autorise: number
  montant_utilise: number
  date_debut: Date
  date_fin: Date
  jours_depassement: number
  statut: 'SAIN' | 'RETARD' | 'DOUTEUX'
}
```


**Validation Rules**:
- `montant_autorise` > 0
- `montant_utilise` >= 0
- `jours_depassement` >= 0
- `statut` calculé automatiquement:
  - DOUTEUX: jours_depassement >= 90
  - RETARD: montant_utilise > montant_autorise
  - SAIN: sinon

### Model: Commitment

```typescript
interface Commitment {
  id: number
  client_id: number
  mois: string // Format YYYY-MM
  exposition: number
  provision: number
  statut: 'SAIN' | 'RETARD' | 'DOUTEUX'
  score_risque: number
}
```

**Validation Rules**:
- `mois` doit respecter le format YYYY-MM
- `exposition` >= 0
- `provision` >= 0
- `statut` est le statut dominant des prêts/découverts du client
- `provision` calculée selon:
  - SAIN: 1% de l'exposition
  - RETARD: 20% de l'exposition
  - DOUTEUX: 50% de l'exposition
- Contrainte unique: (client_id, mois)

### Model: RiskScore

```typescript
interface RiskScore {
  id: number
  commitment_id: number
  score: number
  criteres: object // JSONB
  created_at: Date
}
```

**Validation Rules**:
- `score` entre 0 et 100
- Score calculé selon statut:
  - SAIN: 100
  - RETARD: 60
  - DOUTEUX: 20

### Model: AuditLog

```typescript
interface AuditLog {
  id: number
  action: string
  ressource: string
  utilisateur: string
  details: object // JSONB
  created_at: Date
}
```

**Validation Rules**:
- Tous les champs sont obligatoires
- `created_at` auto-généré
- `details` peut contenir n'importe quelle structure JSON

## Correctness Properties


### Authentication Properties

**Property 1: Token Validity**
```
∀ request ∈ ProtectedEndpoints:
  request.headers.authorization = "Bearer <token>" ∧
  jwt.verify(token, JWT_SECRET) = valid
  ⟹ request.user = decoded_payload
```

**Property 2: Role-Based Access**
```
∀ endpoint ∈ AdminEndpoints:
  request.user.role = 'ADMIN'
  ⟹ access_granted = true

∀ endpoint ∈ ExtractionEndpoints:
  request.user.role ∈ {'ADMIN', 'RISK_MANAGER'}
  ⟹ access_granted = true
```

**Property 3: Password Security**
```
∀ user ∈ Users:
  user.password_hash = bcrypt.hash(password, 10) ∧
  bcrypt.compare(input_password, user.password_hash) = true
  ⟹ authentication_success = true
```

### Loan Calculation Properties

**Property 4: Monthly Payment Formula (PMT)**
```
∀ loan ∈ Loans:
  r = loan.taux_annuel / 12
  n = loan.duree_mois
  P = loan.montant
  
  IF r = 0 THEN
    mensualite = P / n
  ELSE
    mensualite = (P × r × (1 + r)^n) / ((1 + r)^n - 1)
  
  ⟹ mensualite > 0 ∧ mensualite × n >= P
```

**Property 5: Loan Status Determination**
```
∀ loan ∈ Loans:
  loan.jours_retard >= 90 ⟹ loan.statut = 'DOUTEUX'
  30 <= loan.jours_retard < 90 ⟹ loan.statut = 'RETARD'
  loan.jours_retard < 30 ⟹ loan.statut = 'SAIN'
```

**Property 6: Amortization Schedule Consistency**
```
∀ schedule ∈ LoanSchedules:
  schedule.montant_total = schedule.capital + schedule.interets ∧
  schedule[i].capital_restant = schedule[i-1].capital_restant - schedule[i].capital ∧
  schedule[n].capital_restant = 0
```

### Overdraft Properties

**Property 7: Overdraft Status**
```
∀ overdraft ∈ Overdrafts:
  overdraft.jours_depassement >= 90 ⟹ overdraft.statut = 'DOUTEUX'
  overdraft.montant_utilise > overdraft.montant_autorise ⟹ overdraft.statut = 'RETARD'
  OTHERWISE ⟹ overdraft.statut = 'SAIN'
```


### Commitment Extraction Properties (ETL)

**Property 8: Idempotency**
```
∀ mois ∈ Periods:
  extract(mois) executed multiple times
  ⟹ commitments[mois] = same_result
  
  // Garantie par UPSERT: INSERT ... ON CONFLICT (client_id, mois) DO UPDATE
```

**Property 9: Exposition Calculation**
```
∀ client ∈ Clients, mois ∈ Periods:
  exposition = Σ(loan.capital_restant for loan in active_loans[client, mois])
             + Σ(overdraft.montant_utilise for overdraft in active_overdrafts[client, mois])
  
  ⟹ exposition >= 0
```

**Property 10: Dominant Status**
```
∀ commitment ∈ Commitments:
  statuts = [loan.statut for loan in client_loans] + [od.statut for od in client_overdrafts]
  
  'DOUTEUX' ∈ statuts ⟹ commitment.statut = 'DOUTEUX'
  'RETARD' ∈ statuts ∧ 'DOUTEUX' ∉ statuts ⟹ commitment.statut = 'RETARD'
  OTHERWISE ⟹ commitment.statut = 'SAIN'
```

**Property 11: Provision Calculation**
```
∀ commitment ∈ Commitments:
  commitment.statut = 'SAIN' ⟹ commitment.provision = commitment.exposition × 0.01
  commitment.statut = 'RETARD' ⟹ commitment.provision = commitment.exposition × 0.20
  commitment.statut = 'DOUTEUX' ⟹ commitment.provision = commitment.exposition × 0.50
```

### Risk Scoring Properties

**Property 12: Risk Score Calculation**
```
∀ commitment ∈ Commitments:
  commitment.statut = 'SAIN' ⟹ risk_score = 100
  commitment.statut = 'RETARD' ⟹ risk_score = 60
  commitment.statut = 'DOUTEUX' ⟹ risk_score = 20
  
  ⟹ 0 <= risk_score <= 100
```

**Property 13: Risk Score Persistence**
```
∀ risk_score ∈ RiskScores:
  risk_score.commitment_id ∈ Commitments ∧
  risk_score.criteres = commitment_data ∧
  risk_score.created_at = NOW()
```

### Data Integrity Properties

**Property 14: Referential Integrity**
```
∀ loan ∈ Loans: loan.client_id ∈ Clients.id
∀ overdraft ∈ Overdrafts: overdraft.client_id ∈ Clients.id ∧ overdraft.account_id ∈ Accounts.id
∀ commitment ∈ Commitments: commitment.client_id ∈ Clients.id
∀ loan_schedule ∈ LoanSchedules: loan_schedule.loan_id ∈ Loans.id
∀ risk_score ∈ RiskScores: risk_score.commitment_id ∈ Commitments.id
```


**Property 15: Uniqueness Constraints**
```
∀ user1, user2 ∈ Users: user1.username = user2.username ⟹ user1.id = user2.id
∀ account1, account2 ∈ Accounts: account1.numero = account2.numero ⟹ account1.id = account2.id
∀ c1, c2 ∈ Commitments: (c1.client_id = c2.client_id ∧ c1.mois = c2.mois) ⟹ c1.id = c2.id
```

### Audit Trail Properties

**Property 16: Audit Logging**
```
∀ critical_operation ∈ {login, extract, import, user_management}:
  operation_executed
  ⟹ ∃ log ∈ AuditLog:
      log.action = operation_type ∧
      log.utilisateur = current_user ∧
      log.created_at = operation_timestamp
```

**Property 17: Audit Immutability**
```
∀ log ∈ AuditLog:
  log.created_at = t
  ⟹ ∀ t' > t: log remains unchanged
  
  // Audit logs are append-only, never modified or deleted
```

## Error Handling

### Error Scenario 1: Authentication Failure

**Condition**: Token manquant, invalide, ou expiré
**Response**: HTTP 401 Unauthorized
```json
{
  "error": "Token manquant" | "Token invalide ou expiré"
}
```
**Recovery**: Utilisateur redirigé vers page de login

### Error Scenario 2: Authorization Failure

**Condition**: Utilisateur authentifié mais rôle insuffisant
**Response**: HTTP 403 Forbidden
```json
{
  "error": "Accès refusé"
}
```
**Recovery**: Message d'erreur affiché, utilisateur reste sur la page courante

### Error Scenario 3: Resource Not Found

**Condition**: Client, prêt, ou engagement inexistant
**Response**: HTTP 404 Not Found
```json
{
  "error": "Engagement client" | "Client non trouvé" | "Prêt non trouvé"
}
```
**Recovery**: Message d'erreur affiché, utilisateur peut réessayer

### Error Scenario 4: Validation Error

**Condition**: Données invalides (format mois, montants négatifs, etc.)
**Response**: HTTP 400 Bad Request
```json
{
  "error": "Format mois invalide (YYYY-MM)" | "Montant doit être positif"
}
```
**Recovery**: Message d'erreur affiché avec indication du problème


### Error Scenario 5: Database Connection Error

**Condition**: PostgreSQL indisponible ou erreur de connexion
**Response**: HTTP 500 Internal Server Error
```json
{
  "error": "Erreur serveur"
}
```
**Recovery**: Système log l'erreur, utilisateur invité à réessayer plus tard

### Error Scenario 6: CSV Import Error

**Condition**: Fichier CSV mal formaté ou données invalides
**Response**: HTTP 400 Bad Request
```json
{
  "error": "Format CSV invalide",
  "details": {
    "line": 5,
    "message": "Montant invalide"
  }
}
```
**Recovery**: Message d'erreur détaillé, utilisateur corrige le fichier et réessaye

### Error Scenario 7: Duplicate User Creation

**Condition**: Tentative de créer un utilisateur avec username existant
**Response**: HTTP 409 Conflict
```json
{
  "error": "Nom d'utilisateur déjà existant"
}
```
**Recovery**: Message d'erreur affiché, utilisateur choisit un autre username

## Testing Strategy

### Unit Testing Approach

**Domain Layer Testing**:
- Tester les entités (Loan, Overdraft, Commitment)
- Tester les calculs métier (mensualité, provision, statut)
- Tester les use cases en isolation avec mocks des repositories
- Vérifier les validations et exceptions

**Test Cases Clés**:
1. Loan.calculerMensualite() avec différents taux et durées
2. Loan.determinerStatut() pour tous les seuils (0, 29, 30, 89, 90 jours)
3. Overdraft.determinerStatut() pour tous les cas
4. Commitment.statutDominant() avec différentes combinaisons
5. Commitment.calculerProvision() pour chaque statut
6. ExtractMonthlyCommitmentsUseCase avec données variées
7. GetRiskScoreUseCase avec engagements existants et inexistants

**Infrastructure Layer Testing**:
- Tester les repositories avec base de données de test
- Vérifier les requêtes SQL et transformations
- Tester les controllers avec requêtes HTTP mockées
- Vérifier les middlewares (authenticate, authorize)

**Frontend Testing**:
- Tester les composants avec React Testing Library
- Tester les hooks (useAuth)
- Tester les appels API avec MSW (Mock Service Worker)
- Tester la navigation et les routes protégées


### Property-Based Testing Approach

**Property Test Library**: fast-check (JavaScript/TypeScript)

**Property Tests à Implémenter**:

1. **Loan Mensualité Property**:
```javascript
fc.assert(
  fc.property(
    fc.float({min: 1000, max: 1000000}), // montant
    fc.float({min: 0, max: 0.20}),       // taux
    fc.integer({min: 1, max: 360}),      // durée
    (montant, taux, duree) => {
      const mensualite = Loan.calculerMensualite(montant, taux, duree)
      return mensualite > 0 && mensualite * duree >= montant
    }
  )
)
```

2. **Loan Status Property**:
```javascript
fc.assert(
  fc.property(
    fc.integer({min: 0, max: 365}), // jours_retard
    (jours) => {
      const statut = Loan.determinerStatut(jours)
      if (jours >= 90) return statut === 'DOUTEUX'
      if (jours >= 30) return statut === 'RETARD'
      return statut === 'SAIN'
    }
  )
)
```

3. **Provision Calculation Property**:
```javascript
fc.assert(
  fc.property(
    fc.float({min: 0, max: 10000000}),           // exposition
    fc.constantFrom('SAIN', 'RETARD', 'DOUTEUX'), // statut
    (exposition, statut) => {
      const provision = Commitment.calculerProvision(exposition, statut)
      const expected = {
        'SAIN': exposition * 0.01,
        'RETARD': exposition * 0.20,
        'DOUTEUX': exposition * 0.50
      }[statut]
      return Math.abs(provision - expected) < 0.01
    }
  )
)
```

4. **Risk Score Property**:
```javascript
fc.assert(
  fc.property(
    fc.constantFrom('SAIN', 'RETARD', 'DOUTEUX'),
    (statut) => {
      const commitment = { statut }
      const score = useCase._calculerScore(commitment)
      return score >= 0 && score <= 100 &&
        (statut === 'SAIN' ? score === 100 :
         statut === 'RETARD' ? score === 60 :
         score === 20)
    }
  )
)
```

5. **Extraction Idempotency Property**:
```javascript
fc.assert(
  fc.property(
    fc.date({min: new Date('2020-01-01'), max: new Date('2025-12-31')}),
    async (date) => {
      const mois = date.toISOString().slice(0, 7)
      const result1 = await extractUseCase.execute(mois)
      const result2 = await extractUseCase.execute(mois)
      const commitments1 = await extractUseCase.getByMois(mois)
      const commitments2 = await extractUseCase.getByMois(mois)
      return JSON.stringify(commitments1) === JSON.stringify(commitments2)
    }
  )
)
```


### Integration Testing Approach

**API Integration Tests**:
- Tester les endpoints avec supertest
- Vérifier les flux complets (login → opération → logout)
- Tester les autorisations RBAC
- Vérifier les transactions de base de données

**Test Scenarios**:

1. **Authentication Flow**:
   - POST /api/auth/login avec credentials valides → 200 + token
   - POST /api/auth/login avec credentials invalides → 401
   - GET /api/clients sans token → 401
   - GET /api/clients avec token valide → 200

2. **RBAC Flow**:
   - USER tente GET /api/audit → 403
   - ADMIN tente GET /api/audit → 200
   - USER tente POST /api/extract/monthly → 403
   - RISK_MANAGER tente POST /api/extract/monthly → 200

3. **Extraction Flow**:
   - POST /api/extract/monthly avec mois valide → 200
   - GET /api/extract/monthly/:mois → 200 avec commitments
   - Vérifier idempotence: 2 extractions successives → mêmes résultats

4. **Risk Scoring Flow**:
   - POST /api/extract/monthly pour créer engagement
   - GET /api/risk/score avec clientId et mois → 200 avec score
   - Vérifier score correspond au statut

5. **Import Flow**:
   - POST /api/admin/import/clients avec CSV valide → 200
   - Vérifier données insérées dans DB
   - POST /api/admin/import/clients avec CSV invalide → 400

**Database Integration Tests**:
- Tester les repositories avec PostgreSQL de test
- Vérifier les contraintes (FK, unique)
- Tester les transactions et rollbacks
- Vérifier les performances des requêtes complexes

## Performance Considerations

### Database Optimization

**Indexes**:
```sql
-- Index sur foreign keys pour jointures rapides
CREATE INDEX idx_loans_client_id ON loans(client_id);
CREATE INDEX idx_overdrafts_client_id ON overdrafts(client_id);
CREATE INDEX idx_commitments_client_id ON commitments(client_id);
CREATE INDEX idx_commitments_mois ON commitments(mois);
CREATE INDEX idx_loan_schedules_loan_id ON loan_schedules(loan_id);

-- Index composite pour requêtes fréquentes
CREATE INDEX idx_commitments_client_mois ON commitments(client_id, mois);
CREATE INDEX idx_loans_date_statut ON loans(date_debut, statut);
```

**Query Optimization**:
- Utiliser des requêtes préparées pour éviter SQL injection
- Limiter les SELECT * et ne récupérer que les colonnes nécessaires
- Utiliser des JOINs efficaces plutôt que des requêtes multiples
- Paginer les résultats pour les grandes tables


### Connection Pooling

**Configuration**:
```javascript
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20,              // Maximum de connexions dans le pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
})
```

**Benefits**:
- Réutilisation des connexions
- Réduction de la latence
- Gestion automatique des connexions
- Protection contre l'épuisement des ressources

### Frontend Performance

**Optimizations**:
- Lazy loading des routes avec React.lazy()
- Memoization des composants avec React.memo()
- Debouncing des recherches et filtres
- Pagination des tableaux de données
- Caching des données avec React Query (optionnel)
- Code splitting avec Vite

**Bundle Size**:
- Vite optimise automatiquement le bundle
- Tree shaking pour éliminer le code non utilisé
- Minification en production
- Compression gzip/brotli

### API Response Time Targets

- GET /api/clients: < 200ms
- GET /api/loans: < 300ms
- POST /api/extract/monthly: < 2s (dépend du volume)
- GET /api/risk/score: < 150ms
- POST /api/auth/login: < 500ms (bcrypt intentionnellement lent)

## Security Considerations

### Authentication & Authorization

**JWT Security**:
- Secret key stocké dans variable d'environnement
- Token expiration configurée (ex: 24h)
- Token stocké dans sessionStorage (expire à la fermeture du navigateur)
- Signature HMAC SHA-256

**Password Security**:
- Hashing avec bcrypt (cost factor 10)
- Jamais de stockage en clair
- Validation de la force du mot de passe (optionnel)

**RBAC Implementation**:
- 3 rôles: ADMIN, USER, RISK_MANAGER
- Vérification côté serveur (middleware authorize)
- Affichage conditionnel côté client (UI)
- Principe du moindre privilège

### Input Validation

**Backend Validation**:
- Validation des formats (mois YYYY-MM, montants, dates)
- Sanitization des entrées utilisateur
- Protection contre SQL injection (requêtes préparées)
- Validation des types de données


**Frontend Validation**:
- Validation des formulaires avant soumission
- Messages d'erreur clairs
- Désactivation des boutons pendant le traitement
- Prévention des doubles soumissions

### CORS Configuration

```javascript
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*') // À restreindre en production
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization')
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200)
  }
  next()
})
```

**Production Recommendations**:
- Restreindre Access-Control-Allow-Origin au domaine frontend
- Utiliser HTTPS uniquement
- Configurer Content Security Policy (CSP)
- Activer HSTS (HTTP Strict Transport Security)

### Data Protection

**Sensitive Data**:
- Mots de passe: hashés avec bcrypt
- Tokens JWT: signés et vérifiés
- Données financières: validation stricte
- Logs d'audit: traçabilité complète

**Database Security**:
- Connexions chiffrées (SSL/TLS)
- Credentials dans variables d'environnement
- Principe du moindre privilège pour l'utilisateur DB
- Sauvegardes régulières

### Audit Trail

**Logged Actions**:
- Authentification (login, logout)
- Extraction mensuelle
- Import de données
- Gestion des utilisateurs (création, modification, suppression)
- Calcul de scores de risque

**Audit Log Format**:
```json
{
  "action": "EXTRACT_MONTH",
  "ressource": "commitments",
  "utilisateur": "admin",
  "details": {
    "mois": "2024-01",
    "clients_traites": 150
  },
  "created_at": "2024-01-15T10:30:00Z"
}
```

### Threat Mitigation

**SQL Injection**: Requêtes préparées avec paramètres bindés
**XSS**: Sanitization des entrées, React échappe automatiquement
**CSRF**: Tokens JWT dans headers (pas de cookies)
**Brute Force**: Rate limiting (à implémenter)
**Session Hijacking**: Tokens expirables, HTTPS uniquement

## Dependencies

### Backend Dependencies

**Core**:
- express: ^4.18.2 - Framework web
- pg: ^8.11.0 - Client PostgreSQL
- jsonwebtoken: ^9.0.0 - Génération et vérification JWT
- bcrypt: ^5.1.0 - Hashing de mots de passe
- dotenv: ^16.0.3 - Gestion des variables d'environnement


**Utilities**:
- multer: ^1.4.5-lts.1 - Upload de fichiers CSV
- csv-parser: ^3.0.0 - Parsing de fichiers CSV

**Development**:
- nodemon: ^3.0.1 - Auto-reload en développement

### Frontend Dependencies

**Core**:
- react: ^18.2.0 - Bibliothèque UI
- react-dom: ^18.2.0 - Rendu React
- react-router-dom: ^6.11.0 - Routing
- axios: ^1.4.0 - Client HTTP

**Build Tools**:
- vite: ^4.3.0 - Build tool et dev server
- @vitejs/plugin-react: ^4.0.0 - Plugin React pour Vite

**Development**:
- eslint: ^8.38.0 - Linting
- eslint-plugin-react: ^7.32.2 - Règles React pour ESLint

### Database

**PostgreSQL**: ^14.0 ou supérieur
- Base de données relationnelle
- Support JSONB pour données flexibles
- Transactions ACID
- Contraintes d'intégrité référentielle

### External Services

**Aucun service externe requis**:
- Système autonome (self-contained)
- Pas de dépendances cloud
- Pas d'APIs tierces
- Déploiement on-premise possible

### Environment Variables

**Backend (.env)**:
```bash
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=gestion_bancaire
DB_USER=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_secret_key_here

# Server
PORT=3000
NODE_ENV=development
```

**Frontend (vite.config.js)**:
```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  }
})
```

## Deployment Architecture

### Development Environment

```mermaid
graph LR
    Dev[Developer] --> Vite[Vite Dev Server :5173]
    Dev --> Node[Node.js Server :3000]
    Vite --> Node
    Node --> PG[(PostgreSQL :5432)]
```

**Setup**:
1. PostgreSQL installé localement
2. Backend: `npm install && npm run dev`
3. Frontend: `npm install && npm run dev`
4. Accès: http://localhost:5173


### Production Environment

```mermaid
graph TB
    Users[Users] --> LB[Load Balancer]
    LB --> Web1[Web Server 1]
    LB --> Web2[Web Server 2]
    Web1 --> API1[API Server 1]
    Web2 --> API2[API Server 2]
    API1 --> PG[(PostgreSQL Primary)]
    API2 --> PG
    PG --> Replica[(PostgreSQL Replica)]
```

**Recommendations**:
- Serveur web: Nginx pour servir le frontend statique
- API: Node.js avec PM2 pour la gestion des processus
- Base de données: PostgreSQL avec réplication
- HTTPS: Certificats SSL/TLS
- Monitoring: Logs centralisés, métriques de performance
- Backups: Sauvegardes quotidiennes de la base de données

### Scalability Considerations

**Horizontal Scaling**:
- API stateless (JWT) → facile à scaler horizontalement
- Load balancer pour distribuer le trafic
- Connection pooling pour optimiser les connexions DB

**Vertical Scaling**:
- Augmenter les ressources du serveur PostgreSQL
- Optimiser les requêtes et indexes
- Caching des données fréquemment accédées (Redis optionnel)

**Database Scaling**:
- Read replicas pour les requêtes de lecture
- Partitioning des tables volumineuses (par date)
- Archivage des données anciennes

## Design Patterns Used

### Backend Patterns

**Clean Architecture**:
- Séparation Domain / Application / Infrastructure / Presentation
- Dépendances pointent vers le domaine
- Indépendance vis-à-vis des frameworks

**Repository Pattern**:
- Abstraction de l'accès aux données
- Interfaces dans le domaine, implémentations dans l'infrastructure
- Facilite les tests et le changement de source de données

**Use Case Pattern**:
- Chaque opération métier = un use case
- Orchestration des repositories et services
- Logique métier isolée et testable

**Dependency Injection**:
- Injection des dépendances via constructeurs
- Facilite les tests avec mocks
- Couplage faible entre composants

**Factory Pattern**:
- Création d'entités à partir de données brutes
- Transformation DB rows → Domain entities

### Frontend Patterns

**Context API**:
- Gestion du state global (authentification)
- Évite le prop drilling
- Provider/Consumer pattern

**Higher-Order Component (HOC)**:
- PrivateRoute pour protéger les routes
- Réutilisation de la logique d'authentification

**Container/Presentational Components**:
- Pages = containers (logique, state, API calls)
- Layout = presentational (UI pure)


**Custom Hooks**:
- useAuth() pour accéder au contexte d'authentification
- Encapsulation de la logique réutilisable

## User Interface Design

### Design System

**Color Palette**:
- Primary: #2563eb (bleu)
- Success: #10b981 (vert)
- Warning: #f59e0b (orange)
- Danger: #ef4444 (rouge)
- Neutral: Échelle de gris (#fafafa à #171717)

**Typography**:
- Font: System fonts (-apple-system, BlinkMacSystemFont, Segoe UI, Roboto)
- Sizes: 0.75rem à 1.5rem
- Weights: 400 (normal), 500 (medium), 600 (semibold), 700 (bold)

**Spacing**:
- Base unit: 0.25rem (4px)
- Scale: 0.25rem, 0.5rem, 0.75rem, 1rem, 1.5rem, 2rem, 3rem

**Borders & Shadows**:
- Border radius: 0.25rem à 0.75rem
- Shadows: Subtiles (0-25px blur, rgba(0,0,0,0.03-0.08))
- Borders: 1px solid #e5e5e5

### Component Styling

**Cards**:
- Background: white
- Border: 1px solid #e5e5e5
- Border radius: 0.5rem
- Shadow: 0 1px 2px rgba(0,0,0,0.05)
- Hover: Shadow augmentée

**Buttons**:
- Primary: Bleu (#2563eb), hover plus foncé
- Secondary: Gris clair (#fafafa), border #e5e5e5
- Padding: 0.5rem 1rem
- Border radius: 0.375rem
- Transition: 0.2s

**Tables**:
- Header: Background #fafafa
- Rows: Border bottom #f5f5f5
- Hover: Background légèrement grisé
- Responsive: Scroll horizontal sur mobile

**Forms**:
- Inputs: Border #e5e5e5, focus border bleu
- Labels: Color #525252, font-weight 500
- Error messages: Color #ef4444

### Responsive Design

**Breakpoints**:
- Mobile: < 768px
- Tablet: 768px - 968px
- Desktop: > 968px

**Mobile Adaptations**:
- Menu hamburger pour navigation
- Tables avec scroll horizontal
- Grids deviennent single column
- Font sizes légèrement réduits
- Touch-friendly button sizes


### Accessibility

**WCAG Compliance Considerations**:
- Contraste des couleurs suffisant
- Navigation au clavier possible
- Labels pour tous les inputs
- Messages d'erreur descriptifs
- Focus visible sur les éléments interactifs

**Semantic HTML**:
- Utilisation de balises appropriées (nav, main, footer, table, form)
- Structure hiérarchique des headings
- Alt text pour les images (si présentes)

### User Experience

**Loading States**:
- Indicateurs de chargement pendant les requêtes API
- Désactivation des boutons pendant le traitement
- Messages de feedback clairs

**Error Handling**:
- Messages d'erreur compréhensibles
- Indication de la cause du problème
- Suggestions de résolution

**Navigation**:
- Breadcrumbs implicites (retour depuis détail client)
- Active state sur le lien courant
- Logo cliquable pour retour dashboard

**Data Visualization**:
- Badges colorés pour les statuts (SAIN/RETARD/DOUTEUX)
- Tableaux clairs et lisibles
- Emoji icons pour identification rapide
- Formatage des montants (séparateurs de milliers)

## Future Enhancements

### Potential Features

**Reporting & Analytics**:
- Tableaux de bord avec graphiques (Chart.js, Recharts)
- Rapports PDF exportables
- Analyse de tendances temporelles
- Prévisions de risque

**Advanced Risk Management**:
- Modèles de scoring plus sophistiqués
- Machine learning pour prédiction de défaut
- Stress testing et scénarios
- Alertes automatiques

**Workflow Automation**:
- Notifications par email
- Tâches planifiées (cron jobs)
- Extraction automatique mensuelle
- Génération de rapports automatique

**Data Import/Export**:
- Support de formats additionnels (Excel, JSON)
- Export de données vers autres systèmes
- API REST complète pour intégrations
- Webhooks pour événements

**User Management**:
- Gestion fine des permissions
- Groupes d'utilisateurs
- Historique des actions par utilisateur
- Authentification multi-facteurs (MFA)

**Performance Optimization**:
- Caching avec Redis
- Pagination côté serveur
- Lazy loading des données
- WebSockets pour mises à jour temps réel

### Technical Debt

**Areas for Improvement**:
- Ajouter des tests automatisés (unit, integration, e2e)
- Implémenter rate limiting pour l'API
- Ajouter validation Zod/Joi pour les schémas
- Migrer vers TypeScript pour type safety
- Ajouter monitoring et observability (Prometheus, Grafana)
- Implémenter CI/CD pipeline
- Dockeriser l'application
- Ajouter documentation API (Swagger/OpenAPI)

---

**Document Version**: 1.0  
**Last Updated**: 2024-01-15  
**Status**: Complete - Production System Documentation

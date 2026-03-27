const express = require('express');
const pool = require('./infrastructure/database/pool');
const errorHandler = require('./infrastructure/logging/errorLogger');
const { authenticate, authorize } = require('./infrastructure/web/middleware/authMiddleware');

// Repositories
const ClientRepositoryPostgres = require('./infrastructure/database/repositories/ClientRepositoryPostgres');
const LoanRepositoryPostgres = require('./infrastructure/database/repositories/LoanRepositoryPostgres');
const OverdraftRepositoryPostgres = require('./infrastructure/database/repositories/OverdraftRepositoryPostgres');
const CommitmentRepositoryPostgres = require('./infrastructure/database/repositories/CommitmentRepositoryPostgres');
const RiskRepositoryPostgres = require('./infrastructure/database/repositories/RiskRepositoryPostgres');
const AuditRepositoryPostgres = require('./infrastructure/database/repositories/AuditRepositoryPostgres');
const ReportRepositoryPostgres = require('./infrastructure/database/repositories/ReportRepositoryPostgres');
const UserRepositoryPostgres = require('./infrastructure/database/repositories/UserRepositoryPostgres');
const AccountRepositoryPostgres = require('./infrastructure/database/repositories/AccountRepositoryPostgres');

// Use Cases
const GetLoanDetailsUseCase = require('./domain/services/loan/GetLoanDetailsUseCase');
const SimulateLoanUseCase = require('./domain/services/loan/SimulateLoanUseCase');
const ExtractMonthlyCommitmentsUseCase = require('./domain/services/extraction/ExtractMonthlyCommitmentsUseCase');
const GetRiskScoreUseCase = require('./domain/services/risk/GetRiskScoreUseCase');

// Controllers
const AuthController = require('./infrastructure/web/controllers/authController');
const ClientController = require('./infrastructure/web/controllers/clientController');
const LoanController = require('./infrastructure/web/controllers/loanController');
const ExtractionController = require('./infrastructure/web/controllers/extractionController');
const RiskController = require('./infrastructure/web/controllers/riskController');
const ImportController = require('./infrastructure/web/controllers/importController');

// Routes
const authRoutes = require('./infrastructure/web/routes/authRoutes');
const clientRoutes = require('./infrastructure/web/routes/clientRoutes');
const loanRoutes = require('./infrastructure/web/routes/loanRoutes');
const extractionRoutes = require('./infrastructure/web/routes/extractionRoutes');
const riskRoutes = require('./infrastructure/web/routes/riskRoutes');
const importRoutes = require('./infrastructure/web/routes/importRoutes');

const auditRoutes = require('./infrastructure/web/routes/auditRoutes');

const app = express();

// CORS configuration
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());

// Instanciation repositories
const clientRepo = new ClientRepositoryPostgres(pool);
const loanRepo = new LoanRepositoryPostgres(pool);
const overdraftRepo = new OverdraftRepositoryPostgres(pool);
const commitmentRepo = new CommitmentRepositoryPostgres(pool);
const riskRepo = new RiskRepositoryPostgres(pool);
const auditRepo = new AuditRepositoryPostgres(pool);
const reportRepo = new ReportRepositoryPostgres(pool);
const userRepo = new UserRepositoryPostgres(pool);
const accountRepo = new AccountRepositoryPostgres(pool);

// Instanciation controllers
const authController = new AuthController(userRepo, auditRepo);
const clientController = new ClientController(clientRepo, loanRepo, overdraftRepo);
const loanController = new LoanController(new GetLoanDetailsUseCase(loanRepo), new SimulateLoanUseCase());
const extractionController = new ExtractionController(
  new ExtractMonthlyCommitmentsUseCase(loanRepo, overdraftRepo, commitmentRepo, auditRepo)
);
const riskController = new RiskController(new GetRiskScoreUseCase(commitmentRepo, riskRepo), reportRepo);
const importController = new ImportController(clientRepo, loanRepo, accountRepo, overdraftRepo, auditRepo);

// Routes publiques
app.use('/api/auth', authRoutes(authController));

// Routes protégées par JWT
app.use('/api/clients', authenticate, clientRoutes(clientController));
app.use('/api/loans', authenticate, loanRoutes(loanController));
app.use('/api/extract', authenticate, authorize('ADMIN', 'RISK_MANAGER'), extractionRoutes(extractionController));
app.use('/api/risk', authenticate, riskRoutes(riskController));
app.use('/api/audit', authenticate, authorize('ADMIN'), auditRoutes(auditRepo));
app.use('/api/admin', authenticate, authorize('ADMIN'), importRoutes(importController));

app.use(errorHandler);
module.exports = app;

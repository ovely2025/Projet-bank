const csv = require('csv-parser');
const { Readable } = require('stream');

class ImportController {
  constructor(clientRepo, loanRepo, accountRepo, overdraftRepo, auditRepo) {
    this.clientRepo = clientRepo;
    this.loanRepo = loanRepo;
    this.accountRepo = accountRepo;
    this.overdraftRepo = overdraftRepo;
    this.auditRepo = auditRepo;
  }

  // POST /api/admin/import-data
  importData = async (req, res, next) => {
    try {
      const results = {
        clients: 0,
        loans: 0,
        accounts: 0,
        overdrafts: 0
      };

      // Import clients (obligatoire)
      if (req.files?.clients) {
        const clientsData = await this.parseCSV(req.files.clients[0].buffer);
        for (const row of clientsData) {
          await this.clientRepo.create({
            nom: row.nom,
            segment: row.segment || 'PARTICULIER'
          });
          results.clients++;
        }
      } else {
        return res.status(400).json({ error: 'Le fichier clients.csv est obligatoire' });
      }

      // Import loans (optionnel)
      if (req.files?.loans) {
        const loansData = await this.parseCSV(req.files.loans[0].buffer);
        for (const row of loansData) {
          await this.loanRepo.create({
            clientId: parseInt(row.client_id),
            montant: parseFloat(row.montant),
            tauxAnnuel: parseFloat(row.taux_annuel),
            dureeMois: parseInt(row.duree_mois),
            dateDebut: row.date_debut,
            capitalRestant: parseFloat(row.capital_restant),
            joursRetard: parseInt(row.jours_retard || 0),
            statut: row.statut || 'SAIN'
          });
          results.loans++;
        }
      }

      // Import accounts (optionnel)
      if (req.files?.accounts) {
        const accountsData = await this.parseCSV(req.files.accounts[0].buffer);
        for (const row of accountsData) {
          await this.accountRepo.create({
            clientId: parseInt(row.client_id),
            numero: row.numero,
            solde: parseFloat(row.solde),
            devise: row.devise || 'XOF'
          });
          results.accounts++;
        }
      }

      // Import overdrafts (optionnel)
      if (req.files?.overdrafts) {
        const overdraftsData = await this.parseCSV(req.files.overdrafts[0].buffer);
        for (const row of overdraftsData) {
          await this.overdraftRepo.create({
            clientId: parseInt(row.client_id),
            accountId: parseInt(row.account_id),
            montantAutorise: parseFloat(row.montant_autorise),
            montantUtilise: parseFloat(row.montant_utilise),
            dateDebut: row.date_debut,
            dateFin: row.date_fin,
            joursDepassement: parseInt(row.jours_depassement || 0),
            statut: row.statut || 'SAIN'
          });
          results.overdrafts++;
        }
      }

      // Log audit
      await this.auditRepo.log({
        action: 'IMPORT_DATA',
        ressource: 'admin',
        utilisateur: req.user.username,
        details: results
      });

      res.json(results);
    } catch (err) {
      next(err);
    }
  };

  // Fonction utilitaire pour parser CSV
  parseCSV(buffer) {
    return new Promise((resolve, reject) => {
      const results = [];
      const stream = Readable.from(buffer.toString());
      
      stream
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => resolve(results))
        .on('error', (error) => reject(error));
    });
  }
}

module.exports = ImportController;

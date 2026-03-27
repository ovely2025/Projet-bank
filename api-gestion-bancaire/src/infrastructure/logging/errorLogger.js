const { DomainError } = require('../../domain/exceptions/DomainError');

function errorHandler(err, req, res, next) {
  res.setHeader('Content-Type', 'application/json');
  if (err instanceof DomainError) {
    return res.status(err.statusCode).json({ error: err.message });
  }
  console.error(err.stack || err);
  res.status(500).json({ error: 'Erreur interne du serveur', detail: err.message });
}

module.exports = errorHandler;

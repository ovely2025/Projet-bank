const { Router } = require('express');
module.exports = (auditRepo) => {
  const router = Router();
  router.get('/', async (req, res, next) => {
    try {
      const { limit } = req.query;
      const logs = await auditRepo.findAll({ limit: limit || 50 });
      res.json(logs);
    } catch (err) { next(err); }
  });
  return router;
};

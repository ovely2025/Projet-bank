const { Router } = require('express');
module.exports = (controller) => {
  const router = Router();
  router.get('/', controller.getAll);
  router.get('/count', controller.getCount);
  router.get('/:id', controller.getById);
  router.get('/:id/loans', controller.getLoans);
  router.get('/:id/overdraft', controller.getOverdraft);
  return router;
};

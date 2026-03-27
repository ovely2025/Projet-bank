const { Router } = require('express');

module.exports = (controller) => {
  const router = Router();
  router.get('/simulated-date', controller.getSimulatedDate);
  router.get('/bl32/:monthendid', controller.getCustomerProfile);
  router.get('/contagion', controller.getClassContagion);
  return router;
};

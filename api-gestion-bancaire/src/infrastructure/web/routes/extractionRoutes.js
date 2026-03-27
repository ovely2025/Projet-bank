const { Router } = require('express');
module.exports = (controller) => {
  const router = Router();
  router.post('/month', controller.extract);
  router.get('/month/:mois', controller.getCommitments);
  return router;
};

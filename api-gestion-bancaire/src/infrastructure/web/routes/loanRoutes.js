const { Router } = require('express');
module.exports = (controller) => {
  const router = Router();
  router.post('/simulate', controller.simulate);
  router.get('/client/:clientId', controller.getByClient);
  router.get('/:id/schedules', controller.getSchedules);
  router.get('/:id', controller.getById);
  return router;
};

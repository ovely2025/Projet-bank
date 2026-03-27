const { Router } = require('express');
module.exports = (controller) => {
  const router = Router();
  router.get('/score/:clientId', controller.getScore);
  router.get('/bl32', controller.getBl32);
  return router;
};

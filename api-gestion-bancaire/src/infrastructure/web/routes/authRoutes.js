const { Router } = require('express');
const { authenticate, authorize } = require('../middleware/authMiddleware');

module.exports = (controller) => {
  const router = Router();
  
  // Routes publiques
  router.post('/register', controller.register);
  router.post('/login', controller.login);
  
  // Routes ADMIN uniquement
  router.get('/users', authenticate, authorize('ADMIN'), controller.getAllUsers);
  router.put('/users/:id', authenticate, authorize('ADMIN'), controller.updateUser);
  router.delete('/users/:id', authenticate, authorize('ADMIN'), controller.deleteUser);
  router.post('/users/:id/reset-password', authenticate, authorize('ADMIN'), controller.resetPassword);
  
  return router;
};

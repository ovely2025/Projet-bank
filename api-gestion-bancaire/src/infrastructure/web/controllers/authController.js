const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

class AuthController {
  constructor(userRepository, auditRepository) {
    this.userRepo = userRepository;
    this.auditRepo = auditRepository;
  }

  // POST /api/auth/register
  register = async (req, res, next) => {
    try {
      const { username, password, role } = req.body;
      if (!username || !password) return res.status(400).json({ error: 'username et password requis' });
      const existing = await this.userRepo.findByUsername(username);
      if (existing) return res.status(409).json({ error: 'Utilisateur déjà existant' });
      const passwordHash = await bcrypt.hash(password, 10);
      const user = await this.userRepo.create({ username, passwordHash, role });
      res.status(201).json({ id: user.id, username: user.username, role: user.role });
    } catch (err) { next(err); }
  };

  // POST /api/auth/login
  login = async (req, res, next) => {
    try {
      const { username, password } = req.body;
      const user = await this.userRepo.findByUsername(username);
      if (!user) return res.status(401).json({ error: 'Identifiants invalides' });
      const valid = await bcrypt.compare(password, user.password_hash);
      if (!valid) return res.status(401).json({ error: 'Identifiants invalides' });
      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
      );
      await this.auditRepo.log({ action: 'LOGIN', ressource: 'auth', utilisateur: username });
      res.json({ token, role: user.role, username: user.username });
    } catch (err) { next(err); }
  };

  // GET /api/auth/users (ADMIN only)
  getAllUsers = async (req, res, next) => {
    try {
      const users = await this.userRepo.findAll();
      res.json(users);
    } catch (err) { next(err); }
  };

  // PUT /api/auth/users/:id (ADMIN only)
  updateUser = async (req, res, next) => {
    try {
      const { id } = req.params;
      const { role } = req.body;
      
      if (!['ADMIN', 'RISK_MANAGER', 'USER'].includes(role)) {
        return res.status(400).json({ error: 'Rôle invalide' });
      }
      
      const user = await this.userRepo.updateRole(id, role);
      await this.auditRepo.log({ 
        action: 'UPDATE_USER_ROLE', 
        ressource: 'users', 
        utilisateur: req.user.username,
        details: { userId: id, newRole: role }
      });
      
      res.json(user);
    } catch (err) { next(err); }
  };

  // DELETE /api/auth/users/:id (ADMIN only)
  deleteUser = async (req, res, next) => {
    try {
      const { id } = req.params;
      
      // Empêcher la suppression de son propre compte
      if (parseInt(id) === req.user.id) {
        return res.status(400).json({ error: 'Vous ne pouvez pas supprimer votre propre compte' });
      }
      
      await this.userRepo.delete(id);
      await this.auditRepo.log({ 
        action: 'DELETE_USER', 
        ressource: 'users', 
        utilisateur: req.user.username,
        details: { userId: id }
      });
      
      res.json({ message: 'Utilisateur supprimé' });
    } catch (err) { next(err); }
  };

  // POST /api/auth/users/:id/reset-password (ADMIN only)
  resetPassword = async (req, res, next) => {
    try {
      const { id } = req.params;
      const { newPassword } = req.body;
      
      if (!newPassword || newPassword.length < 6) {
        return res.status(400).json({ error: 'Mot de passe trop court (min 6 caractères)' });
      }
      
      const passwordHash = await bcrypt.hash(newPassword, 10);
      await this.userRepo.updatePassword(id, passwordHash);
      
      await this.auditRepo.log({ 
        action: 'RESET_PASSWORD', 
        ressource: 'users', 
        utilisateur: req.user.username,
        details: { userId: id }
      });
      
      res.json({ message: 'Mot de passe réinitialisé' });
    } catch (err) { next(err); }
  };
}
module.exports = AuthController;

class UserRepositoryPostgres {
  constructor(pool) { this.pool = pool; }

  async findByUsername(username) {
    const { rows } = await this.pool.query(
      'SELECT * FROM users WHERE username = $1', [username]
    );
    return rows[0] || null;
  }

  async create({ username, passwordHash, role = 'USER' }) {
    const { rows } = await this.pool.query(
      'INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3) RETURNING id, username, role',
      [username, passwordHash, role]
    );
    return rows[0];
  }

  async findAll() {
    const { rows } = await this.pool.query(
      'SELECT id, username, role FROM users ORDER BY id'
    );
    return rows;
  }

  async updateRole(id, role) {
    const { rows } = await this.pool.query(
      'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, username, role',
      [role, id]
    );
    return rows[0];
  }

  async updatePassword(id, passwordHash) {
    await this.pool.query(
      'UPDATE users SET password_hash = $1 WHERE id = $2',
      [passwordHash, id]
    );
  }

  async delete(id) {
    await this.pool.query('DELETE FROM users WHERE id = $1', [id]);
  }
}
module.exports = UserRepositoryPostgres;

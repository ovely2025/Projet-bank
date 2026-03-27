import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api/axios';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({ username: '', password: '', role: 'USER' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const { data } = await api.get('/auth/users');
      setUsers(data);
    } catch (err) {
      setError('Erreur lors du chargement');
    }
  };

  const handleCreate = () => {
    setModalType('create');
    setFormData({ username: '', password: '', role: 'USER' });
    setSelectedUser(null);
    setShowModal(true);
    setError('');
  };

  const handleEdit = (user) => {
    setModalType('edit');
    setSelectedUser(user);
    setFormData({ ...user, password: '' });
    setShowModal(true);
    setError('');
  };

  const handleResetPassword = (user) => {
    setModalType('reset');
    setSelectedUser(user);
    setFormData({ password: '' });
    setShowModal(true);
    setError('');
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Supprimer "${user.username}" ?`)) return;

    try {
      await api.delete(`/auth/users/${user.id}`);
      setSuccess(`Utilisateur supprimé`);
      loadUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (modalType === 'create') {
        await api.post('/auth/register', {
          username: formData.username,
          password: formData.password,
          role: formData.role
        });
        setSuccess('Utilisateur créé');
      } else if (modalType === 'edit') {
        await api.put(`/auth/users/${selectedUser.id}`, {
          role: formData.role
        });
        setSuccess('Rôle modifié');
      } else if (modalType === 'reset') {
        await api.post(`/auth/users/${selectedUser.id}/reset-password`, {
          newPassword: formData.password
        });
        setSuccess('Mot de passe réinitialisé');
      }

      setShowModal(false);
      loadUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur');
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'ADMIN': return '#ef4444';
      case 'RISK_MANAGER': return '#f59e0b';
      case 'USER': return '#10b981';
      default: return '#737373';
    }
  };

  return (
    <Layout>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>👥 Utilisateurs</h1>
          <p style={styles.subtitle}>{users.length} utilisateur{users.length > 1 ? 's' : ''}</p>
        </div>
        <button style={styles.btnCreate} onClick={handleCreate}>
          ➕ Nouvel utilisateur
        </button>
      </div>

      {error && <div style={styles.error}>❌ {error}</div>}
      {success && <div style={styles.success}>✅ {success}</div>}

      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.thead}>
              <th style={styles.th}>ID</th>
              <th style={{ ...styles.th, textAlign: 'left' }}>Nom d'utilisateur</th>
              <th style={styles.th}>Rôle</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} style={styles.row}>
                <td style={styles.td}>{user.id}</td>
                <td style={{ ...styles.td, textAlign: 'left', fontWeight: '500' }}>
                  👤 {user.username}
                </td>
                <td style={styles.td}>
                  <span style={{...styles.badge, background: getRoleBadgeColor(user.role)}}>
                    {user.role}
                  </span>
                </td>
                <td style={styles.td}>
                  <div style={styles.actions}>
                    <button style={styles.btnEdit} onClick={() => handleEdit(user)}>
                      ✏️ Modifier
                    </button>
                    <button style={styles.btnReset} onClick={() => handleResetPassword(user)}>
                      🔑 Réinitialiser
                    </button>
                    <button style={styles.btnDelete} onClick={() => handleDelete(user)}>
                      🗑️ Supprimer
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div style={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>
              {modalType === 'create' && '➕ Créer un utilisateur'}
              {modalType === 'edit' && '✏️ Modifier le rôle'}
              {modalType === 'reset' && '🔑 Réinitialiser le mot de passe'}
            </h2>

            <form onSubmit={handleSubmit}>
              {modalType === 'create' && (
                <>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Nom d'utilisateur</label>
                    <input
                      style={styles.input}
                      type="text"
                      value={formData.username}
                      onChange={(e) => setFormData({...formData, username: e.target.value})}
                      required
                    />
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Mot de passe</label>
                    <input
                      style={styles.input}
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      required
                      minLength={6}
                    />
                    <small style={styles.hint}>Minimum 6 caractères</small>
                  </div>
                </>
              )}

              {modalType === 'edit' && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>Utilisateur: {selectedUser?.username}</label>
                </div>
              )}

              {modalType === 'reset' && (
                <>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Utilisateur: {selectedUser?.username}</label>
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Nouveau mot de passe</label>
                    <input
                      style={styles.input}
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      required
                      minLength={6}
                    />
                    <small style={styles.hint}>Minimum 6 caractères</small>
                  </div>
                </>
              )}

              {(modalType === 'create' || modalType === 'edit') && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>Rôle</label>
                  <select
                    style={styles.select}
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                    required
                  >
                    <option value="USER">USER - Utilisateur standard</option>
                    <option value="RISK_MANAGER">RISK_MANAGER - Gestionnaire de risques</option>
                    <option value="ADMIN">ADMIN - Administrateur</option>
                  </select>
                </div>
              )}

              {error && <div style={styles.modalError}>❌ {error}</div>}

              <div style={styles.modalActions}>
                <button type="button" style={styles.btnCancel} onClick={() => setShowModal(false)}>
                  Annuler
                </button>
                <button type="submit" style={styles.btnSubmit}>
                  {modalType === 'create' && 'Créer'}
                  {modalType === 'edit' && 'Modifier'}
                  {modalType === 'reset' && 'Réinitialiser'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.875rem' },
  title: { fontSize: '1.5rem', fontWeight: '600', color: '#171717', marginBottom: '0.25rem' },
  subtitle: { color: '#737373', fontSize: '0.875rem' },
  btnCreate: { background: '#2563eb', color: '#fff', border: 'none', padding: '0.625rem 1rem', borderRadius: '0.375rem', fontSize: '0.875rem', cursor: 'pointer', fontWeight: '500', transition: 'all 0.2s' },
  error: { background: '#fef2f2', color: '#991b1b', padding: '0.875rem', borderRadius: '0.375rem', marginBottom: '1rem', fontSize: '0.875rem', border: '1px solid #fecaca' },
  success: { background: '#f0fdf4', color: '#166534', padding: '0.875rem', borderRadius: '0.375rem', marginBottom: '1rem', fontSize: '0.875rem', border: '1px solid #bbf7d0' },
  tableWrapper: { background: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', border: '1px solid #e5e5e5', overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#fafafa', borderBottom: '1px solid #e5e5e5' },
  th: { padding: '0.875rem 1rem', textAlign: 'center', fontWeight: '500', fontSize: '0.875rem', color: '#525252' },
  row: { borderBottom: '1px solid #f5f5f5' },
  td: { padding: '0.875rem 1rem', textAlign: 'center', fontSize: '0.875rem', color: '#404040' },
  badge: { display: 'inline-block', padding: '0.3rem 0.65rem', borderRadius: '0.3rem', color: '#fff', fontSize: '0.75rem', fontWeight: '500', textTransform: 'uppercase' },
  actions: { display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' },
  btnEdit: { background: '#2563eb', color: '#fff', border: 'none', padding: '0.45rem 0.8rem', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: '500', transition: 'all 0.2s' },
  btnReset: { background: '#f59e0b', color: '#fff', border: 'none', padding: '0.45rem 0.8rem', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: '500', transition: 'all 0.2s' },
  btnDelete: { background: '#ef4444', color: '#fff', border: 'none', padding: '0.45rem 0.8rem', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: '500', transition: 'all 0.2s' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { background: 'white', padding: '1.75rem', borderRadius: '0.5rem', width: '90%', maxWidth: '480px', maxHeight: '90vh', overflow: 'auto', boxShadow: '0 10px 25px rgba(0,0,0,0.15)' },
  modalTitle: { fontSize: '1.25rem', fontWeight: '600', color: '#171717', marginBottom: '1.5rem' },
  formGroup: { marginBottom: '1.25rem' },
  label: { display: 'block', marginBottom: '0.5rem', color: '#404040', fontWeight: '500', fontSize: '0.875rem' },
  input: { width: '100%', padding: '0.625rem 0.875rem', border: '1px solid #e5e5e5', borderRadius: '0.375rem', fontSize: '0.875rem', boxSizing: 'border-box', transition: 'all 0.2s', outline: 'none' },
  select: { width: '100%', padding: '0.625rem 0.875rem', border: '1px solid #e5e5e5', borderRadius: '0.375rem', fontSize: '0.875rem', boxSizing: 'border-box', transition: 'all 0.2s', outline: 'none' },
  hint: { display: 'block', marginTop: '0.375rem', color: '#737373', fontSize: '0.8125rem' },
  modalError: { background: '#fef2f2', color: '#991b1b', padding: '0.75rem', borderRadius: '0.375rem', marginBottom: '1rem', fontSize: '0.875rem', border: '1px solid #fecaca' },
  modalActions: { display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.75rem' },
  btnCancel: { background: '#fafafa', color: '#525252', border: '1px solid #e5e5e5', padding: '0.625rem 1rem', borderRadius: '0.375rem', fontSize: '0.875rem', cursor: 'pointer', fontWeight: '500', transition: 'all 0.2s' },
  btnSubmit: { background: '#2563eb', color: '#fff', border: 'none', padding: '0.625rem 1rem', borderRadius: '0.375rem', fontSize: '0.875rem', cursor: 'pointer', fontWeight: '500', transition: 'all 0.2s' }
};

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.username, form.password);
      navigate('/dashboard');
    } catch {
      setError('Identifiants invalides');
    }
    setLoading(false);
  };

  return (
    <div style={styles.container}>
      <div style={styles.card} className="fade-in">
        <div style={styles.header}>
          <div style={styles.logo}>PMS</div>
          <h2 style={styles.title}>Bancaire</h2>
          <p style={styles.subtitle}>Connectez-vous à votre compte</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Nom d'utilisateur</label>
            <input 
              style={styles.input} 
              placeholder="Entrez votre nom d'utilisateur"
              value={form.username} 
              onChange={e => setForm({ ...form, username: e.target.value })} 
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Mot de passe</label>
            <input 
              style={styles.input} 
              type="password" 
              placeholder="Entrez votre mot de passe"
              value={form.password} 
              onChange={e => setForm({ ...form, password: e.target.value })} 
              required
            />
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <button style={styles.button} type="submit" disabled={loading}>
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <div style={styles.footer}>
          <p style={styles.footerText}>© 2025 PMS Bancaire</p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center', 
    minHeight: '100vh', 
    background: '#f5f5f5',
    padding: '1rem',
  },
  card: { 
    background: 'white', 
    padding: '2rem', 
    borderRadius: '0.75rem', 
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', 
    width: '100%',
    maxWidth: '400px',
    border: '1px solid #e5e5e5',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
  },
  logo: {
    background: '#2563eb',
    color: 'white',
    fontWeight: '700',
    fontSize: '1.5rem',
    padding: '0.75rem 1.25rem',
    borderRadius: '0.5rem',
    marginBottom: '1rem',
    letterSpacing: '1px',
    display: 'inline-block',
  },
  title: { 
    fontSize: '1.5rem',
    fontWeight: '600',
    color: '#171717',
    marginBottom: '0.5rem',
  },
  subtitle: { 
    color: '#737373', 
    fontSize: '0.875rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    fontSize: '0.875rem',
    fontWeight: '500',
    color: '#404040',
  },
  input: { 
    width: '100%', 
    padding: '0.625rem 0.875rem', 
    border: '1px solid #e5e5e5', 
    borderRadius: '0.375rem', 
    fontSize: '0.875rem', 
    boxSizing: 'border-box',
    transition: 'all 0.2s',
    outline: 'none',
  },
  button: { 
    width: '100%', 
    padding: '0.625rem', 
    background: '#2563eb', 
    color: '#fff', 
    border: 'none', 
    borderRadius: '0.375rem', 
    fontSize: '0.875rem', 
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'all 0.2s',
    marginTop: '0.5rem',
  },
  error: { 
    color: '#ef4444', 
    background: '#fef2f2',
    padding: '0.75rem',
    borderRadius: '0.375rem',
    fontSize: '0.875rem',
    border: '1px solid #fee2e2',
  },
  footer: {
    marginTop: '2rem',
    paddingTop: '1.5rem',
    borderTop: '1px solid #e5e5e5',
    textAlign: 'center',
  },
  footerText: {
    color: '#a3a3a3',
    fontSize: '0.75rem',
  },
};

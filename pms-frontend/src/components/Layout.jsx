import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const isActive = (path) => location.pathname === path;

  return (
    <div style={styles.wrapper}>
      <nav style={styles.nav}>
        <div style={styles.navContent}>
          <div style={styles.navLeft}>
            <span style={styles.brand}>
              <div style={styles.logoBox}>PMS</div>
              <span style={styles.brandText}>Bancaire</span>
            </span>
          </div>

          <button style={styles.hamburger} onClick={() => setMenuOpen(!menuOpen)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {menuOpen ? (
                <path d="M18 6L6 18M6 6l12 12" />
              ) : (
                <path d="M3 12h18M3 6h18M3 18h18" />
              )}
            </svg>
          </button>

          <div style={styles.links} className={menuOpen ? 'open' : ''}>
            <Link style={{ ...styles.link, ...(isActive('/dashboard') ? styles.linkActive : {}) }} to="/dashboard" onClick={() => setMenuOpen(false)}>
              📊 Clients
            </Link>
            <Link style={{ ...styles.link, ...(isActive('/loans') ? styles.linkActive : {}) }} to="/loans" onClick={() => setMenuOpen(false)}>
              💰 Prêts
            </Link>
            <Link style={{ ...styles.link, ...(isActive('/simulate') ? styles.linkActive : {}) }} to="/simulate" onClick={() => setMenuOpen(false)}>
              🧮 Simulation
            </Link>
            <Link style={{ ...styles.link, ...(isActive('/extraction') ? styles.linkActive : {}) }} to="/extraction" onClick={() => setMenuOpen(false)}>
              📤 Extraction
            </Link>
            <Link style={{ ...styles.link, ...(isActive('/risk') ? styles.linkActive : {}) }} to="/risk" onClick={() => setMenuOpen(false)}>
              ⚠️ Risque
            </Link>
            {user?.role === 'ADMIN' && (
              <>
                <Link style={{ ...styles.link, ...(isActive('/audit') ? styles.linkActive : {}) }} to="/audit" onClick={() => setMenuOpen(false)}>
                  📋 Audit
                </Link>
                <Link style={{ ...styles.link, ...(isActive('/import') ? styles.linkActive : {}) }} to="/import" onClick={() => setMenuOpen(false)}>
                  📥 Import
                </Link>
                <Link style={{ ...styles.link, ...(isActive('/users') ? styles.linkActive : {}) }} to="/users" onClick={() => setMenuOpen(false)}>
                  👥 Utilisateurs
                </Link>
              </>
            )}
          </div>

          <div style={styles.navRight}>
            <span style={styles.username}>{user?.username}</span>
            <button style={styles.logout} onClick={handleLogout}>
              Déconnexion
            </button>
          </div>
        </div>
      </nav>
      <main style={styles.main} className="fade-in">{children}</main>
      <footer style={styles.footer}>
        <div style={styles.footerContent}>
          <p style={styles.footerText}>
            Bienvenue sur PMS Bancaire - Votre solution de gestion de portefeuille
          </p>
          <p style={styles.footerCopy}>© 2025 PMS Bancaire. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}

const styles = {
  wrapper: { minHeight: '100vh', background: '#f5f5f5' },
  nav: { 
    background: 'white', 
    borderBottom: '1px solid #e5e5e5',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
  },
  navContent: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '0 1.5rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '56px',
  },
  navLeft: {
    display: 'flex',
    alignItems: 'center',
  },
  brand: { 
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  logoBox: {
    background: '#2563eb',
    color: 'white',
    fontWeight: '700',
    fontSize: '0.875rem',
    padding: '0.375rem 0.5rem',
    borderRadius: '0.375rem',
    letterSpacing: '0.5px',
  },
  brandText: {
    color: '#171717',
    fontWeight: '600',
    fontSize: '1rem',
  },
  hamburger: { 
    display: 'none', 
    background: 'transparent', 
    border: 'none', 
    color: '#404040', 
    cursor: 'pointer',
    padding: '0.5rem',
  },
  links: { 
    display: 'flex', 
    gap: '0.25rem',
    alignItems: 'center',
  },
  link: { 
    color: '#525252', 
    textDecoration: 'none', 
    fontSize: '0.875rem',
    padding: '0.5rem 0.75rem',
    borderRadius: '0.375rem',
    transition: 'all 0.2s',
    fontWeight: '500',
    whiteSpace: 'nowrap',
  },
  linkActive: {
    background: '#f5f5f5',
    color: '#2563eb',
  },
  navRight: { 
    display: 'flex', 
    alignItems: 'center', 
    gap: '0.875rem',
  },
  username: { 
    color: '#525252', 
    fontSize: '0.875rem', 
    fontWeight: '500',
  },
  logout: { 
    background: '#fafafa', 
    color: '#525252', 
    border: '1px solid #e5e5e5', 
    padding: '0.5rem 0.875rem', 
    borderRadius: '0.375rem', 
    cursor: 'pointer',
    fontWeight: '500',
    fontSize: '0.875rem',
    transition: 'all 0.2s',
    whiteSpace: 'nowrap',
    display: 'flex',
    alignItems: 'center',
  },
  main: { 
    padding: '1.5rem', 
    maxWidth: '1400px', 
    margin: '0 auto',
    minHeight: 'calc(100vh - 56px - 80px)',
  },
  footer: {
    background: 'white',
    borderTop: '1px solid #e5e5e5',
    marginTop: '3rem',
  },
  footerContent: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '1.5rem',
    textAlign: 'center',
  },
  footerText: {
    color: '#525252',
    fontSize: '0.875rem',
    marginBottom: '0.5rem',
    fontWeight: '500',
  },
  footerCopy: {
    color: '#a3a3a3',
    fontSize: '0.75rem',
  },
};

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';

const statutColor = { SAIN: '#10b981', RETARD: '#f59e0b', DOUTEUX: '#ef4444' };

export default function Dashboard() {
  const [clients, setClients] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get('/clients'),
      api.get('/clients/count')
    ]).then(([clientsRes, countRes]) => {
      setClients(clientsRes.data);
      setTotal(countRes.data.total);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <Layout>
        <div style={styles.loading}>Chargement...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>📊 Clients</h1>
          <p style={styles.subtitle}>{total} client{total > 1 ? 's' : ''} au total</p>
        </div>
      </div>

      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.thead}>
              <th style={styles.th}>ID</th>
              <th style={{ ...styles.th, textAlign: 'left' }}>Nom</th>
              <th style={styles.th}>Segment</th>
              <th style={styles.th}>Prêts</th>
              <th style={styles.th}>Découverts</th>
              <th style={styles.th}>Statut</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {clients.map(c => (
              <tr key={c.id} style={styles.row}>
                <td style={styles.td}>{c.id}</td>
                <td style={{ ...styles.td, textAlign: 'left' }} onClick={() => navigate(`/client/${c.id}`)}>
                  <span style={styles.nameLink}>{c.nom}</span>
                </td>
                <td style={styles.td}>
                  <span style={styles.segmentBadge}>{c.segment}</span>
                </td>
                <td style={styles.td}>{c.nb_prets}</td>
                <td style={styles.td}>{c.nb_decouvert}</td>
                <td style={styles.td}>
                  <span style={{ ...styles.badge, background: statutColor[c.statut_risque] || '#737373' }}>
                    {c.statut_risque}
                  </span>
                </td>
                <td style={styles.td}>
                  <div style={styles.actions}>
                    <button style={styles.btn} onClick={() => navigate(`/client/${c.id}`)}>
                      📁 Dossier
                    </button>
                    <button style={styles.btnSecondary} onClick={() => navigate(`/loans?clientId=${c.id}`)}>
                      💰 Prêts
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}

const styles = {
  loading: { 
    textAlign: 'center', 
    padding: '2.5rem', 
    color: '#737373',
    fontSize: '0.9375rem',
  },
  header: {
    marginBottom: '1.5rem',
  },
  title: { 
    fontSize: '1.5rem',
    fontWeight: '600',
    color: '#171717',
    marginBottom: '0.25rem',
  },
  subtitle: {
    color: '#737373',
    fontSize: '0.875rem',
  },
  tableWrapper: {
    background: 'white',
    borderRadius: '0.5rem',
    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    border: '1px solid #e5e5e5',
    overflow: 'hidden',
  },
  table: { 
    width: '100%', 
    borderCollapse: 'collapse',
  },
  thead: { 
    background: '#fafafa',
    borderBottom: '1px solid #e5e5e5',
  },
  th: {
    padding: '0.875rem 1rem',
    textAlign: 'center',
    fontWeight: '500',
    fontSize: '0.875rem',
    color: '#525252',
  },
  row: { 
    borderBottom: '1px solid #f5f5f5',
    transition: 'background 0.2s',
  },
  td: {
    padding: '0.875rem 1rem',
    textAlign: 'center',
    fontSize: '0.875rem',
    color: '#404040',
  },
  nameLink: { 
    color: '#2563eb', 
    fontWeight: '500', 
    cursor: 'pointer',
    transition: 'color 0.2s',
  },
  segmentBadge: {
    background: '#f5f5f5',
    color: '#525252',
    padding: '0.3rem 0.65rem',
    borderRadius: '0.3rem',
    fontSize: '0.8125rem',
    fontWeight: '500',
  },
  badge: { 
    color: '#fff', 
    padding: '0.3rem 0.65rem', 
    borderRadius: '0.3rem', 
    fontSize: '0.75rem',
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  actions: {
    display: 'flex',
    gap: '0.5rem',
    justifyContent: 'center',
  },
  btn: { 
    background: '#2563eb', 
    color: '#fff', 
    border: 'none', 
    padding: '0.45rem 0.8rem', 
    borderRadius: '0.375rem', 
    cursor: 'pointer', 
    fontSize: '0.8125rem', 
    fontWeight: '500',
    transition: 'all 0.2s',
  },
  btnSecondary: {
    background: '#fafafa',
    color: '#525252',
    border: '1px solid #e5e5e5',
    padding: '0.45rem 0.8rem',
    borderRadius: '0.375rem',
    cursor: 'pointer',
    fontSize: '0.8125rem',
    fontWeight: '500',
    transition: 'all 0.2s',
  },
};

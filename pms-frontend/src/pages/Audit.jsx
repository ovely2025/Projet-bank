import { useEffect, useState } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';

export default function Audit() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/audit?limit=100').then(r => {
      setLogs(r.data);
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
          <h1 style={styles.title}>📋 Logs d'audit</h1>
          <p style={styles.subtitle}>{logs.length} entrée{logs.length > 1 ? 's' : ''}</p>
        </div>
      </div>

      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.thead}>
              <th style={styles.th}>Date</th>
              <th style={styles.th}>Action</th>
              <th style={styles.th}>Ressource</th>
              <th style={styles.th}>Utilisateur</th>
              <th style={{ ...styles.th, textAlign: 'left' }}>Détails</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(l => (
              <tr key={l.id} style={styles.row}>
                <td style={styles.td}>
                  {new Date(l.created_at).toLocaleString('fr-FR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </td>
                <td style={styles.td}>
                  <span style={styles.actionBadge}>{l.action}</span>
                </td>
                <td style={styles.td}>{l.ressource}</td>
                <td style={styles.td}>
                  <span style={styles.userBadge}>{l.utilisateur}</span>
                </td>
                <td style={{ ...styles.td, textAlign: 'left', fontSize: '0.75rem', color: '#737373' }}>
                  {JSON.stringify(l.details)}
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
  loading: { textAlign: 'center', padding: '2.5rem', color: '#737373', fontSize: '0.9375rem' },
  header: { marginBottom: '1.5rem' },
  title: { fontSize: '1.5rem', fontWeight: '600', color: '#171717', marginBottom: '0.25rem' },
  subtitle: { color: '#737373', fontSize: '0.875rem' },
  tableWrapper: { background: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', border: '1px solid #e5e5e5', overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#fafafa', borderBottom: '1px solid #e5e5e5' },
  th: { padding: '0.875rem 1rem', textAlign: 'center', fontWeight: '500', fontSize: '0.875rem', color: '#525252' },
  row: { borderBottom: '1px solid #f5f5f5' },
  td: { padding: '0.875rem 1rem', textAlign: 'center', fontSize: '0.875rem', color: '#404040' },
  actionBadge: { background: '#f5f5f5', color: '#525252', padding: '0.3rem 0.65rem', borderRadius: '0.3rem', fontSize: '0.75rem', fontWeight: '500' },
  userBadge: { background: '#fafafa', color: '#404040', padding: '0.3rem 0.65rem', borderRadius: '0.3rem', fontSize: '0.75rem', fontWeight: '500', border: '1px solid #e5e5e5' },
};

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';

const statutColor = { SAIN: '#10b981', RETARD: '#f59e0b', DOUTEUX: '#ef4444' };

export default function Loans() {
  const [params] = useSearchParams();
  const clientId = params.get('clientId') || 1;
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/loans/client/${clientId}`).then(r => {
      setLoans(r.data);
      setLoading(false);
    });
  }, [clientId]);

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
          <h1 style={styles.title}>💰 Prêts du client #{clientId}</h1>
          <p style={styles.subtitle}>{loans.length} prêt{loans.length > 1 ? 's' : ''}</p>
        </div>
      </div>

      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.thead}>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Montant</th>
              <th style={styles.th}>Taux</th>
              <th style={styles.th}>Durée</th>
              <th style={styles.th}>Capital restant</th>
              <th style={styles.th}>Retard</th>
              <th style={styles.th}>Statut</th>
            </tr>
          </thead>
          <tbody>
            {loans.map(l => (
              <tr key={l.id} style={styles.row}>
                <td style={styles.td}>{l.id}</td>
                <td style={styles.td}>{Number(l.montant).toLocaleString()} XAF</td>
                <td style={styles.td}>{(l.tauxAnnuel * 100).toFixed(2)}%</td>
                <td style={styles.td}>{l.dureeMois} mois</td>
                <td style={styles.td}>{Number(l.capitalRestant).toLocaleString()} XAF</td>
                <td style={{ ...styles.td, color: l.joursRetard > 0 ? '#ef4444' : '#10b981', fontWeight: '500' }}>
                  {l.joursRetard}j
                </td>
                <td style={styles.td}>
                  <span style={{ ...styles.badge, background: statutColor[l.statut] }}>
                    {l.statut}
                  </span>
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
  tableWrapper: {
    background: 'white',
    borderRadius: '0.5rem',
    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    border: '1px solid #e5e5e5',
    overflow: 'hidden',
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#fafafa', borderBottom: '1px solid #e5e5e5' },
  th: { padding: '0.875rem 1rem', textAlign: 'center', fontWeight: '500', fontSize: '0.875rem', color: '#525252' },
  row: { borderBottom: '1px solid #f5f5f5' },
  td: { padding: '0.875rem 1rem', textAlign: 'center', fontSize: '0.875rem', color: '#404040' },
  badge: { color: '#fff', padding: '0.3rem 0.65rem', borderRadius: '0.3rem', fontSize: '0.75rem', fontWeight: '500', textTransform: 'uppercase' },
};

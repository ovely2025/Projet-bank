import { useState } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';

export default function Extraction() {
  const [mois, setMois] = useState('2025-03');
  const [result, setResult] = useState(null);
  const [commitments, setCommitments] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleExtract = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/extract/month', { mois });
      setResult(data);
      const r = await api.get(`/extract/month/${mois}`);
      setCommitments(r.data);
    } catch (e) {
      setResult({ error: e.response?.data?.error || 'Erreur' });
    }
    setLoading(false);
  };

  const statutColor = { SAIN: '#10b981', RETARD: '#f59e0b', DOUTEUX: '#ef4444' };

  return (
    <Layout>
      <div style={styles.header}>
        <h1 style={styles.title}>📤 Extraction mensuelle</h1>
        <p style={styles.subtitle}>Traitement ETL des engagements</p>
      </div>

      <div style={styles.card}>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Mois (YYYY-MM)</label>
          <input 
            style={styles.input} 
            value={mois} 
            onChange={e => setMois(e.target.value)} 
            placeholder="2025-03"
            type="month"
          />
        </div>

        <button style={styles.button} onClick={handleExtract} disabled={loading}>
          {loading ? '⏳ Extraction...' : '🚀 Lancer l\'extraction'}
        </button>

        {result && (
          <div style={result.error ? styles.error : styles.success}>
            {result.error ? `❌ ${result.error}` : `✅ ${result.clients_traites} clients traités pour ${result.mois}`}
          </div>
        )}
      </div>

      {commitments.length > 0 && (
        <>
          <h2 style={styles.sectionTitle}>Engagements — {mois}</h2>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  <th style={styles.th}>Client</th>
                  <th style={styles.th}>Exposition</th>
                  <th style={styles.th}>Provision</th>
                  <th style={styles.th}>Statut</th>
                </tr>
              </thead>
              <tbody>
                {commitments.map(c => (
                  <tr key={c.id} style={styles.row}>
                    <td style={styles.td}>{c.nom} (#{c.client_id})</td>
                    <td style={styles.td}>{Number(c.exposition).toLocaleString()} XAF</td>
                    <td style={styles.td}>{Number(c.provision).toLocaleString()} XAF</td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, background: statutColor[c.statut] }}>
                        {c.statut}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Layout>
  );
}

const styles = {
  header: { marginBottom: '1.5rem' },
  title: { fontSize: '1.5rem', fontWeight: '600', color: '#171717', marginBottom: '0.25rem' },
  subtitle: { color: '#737373', fontSize: '0.875rem' },
  card: { background: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '1.25rem', border: '1px solid #e5e5e5' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  label: { fontSize: '0.875rem', fontWeight: '500', color: '#404040' },
  input: { padding: '0.625rem 0.875rem', border: '1px solid #e5e5e5', borderRadius: '0.375rem', fontSize: '0.875rem', transition: 'all 0.2s', outline: 'none' },
  button: { padding: '0.625rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '500', transition: 'all 0.2s' },
  success: { background: '#f0fdf4', color: '#166534', padding: '0.875rem', borderRadius: '0.375rem', fontSize: '0.875rem', border: '1px solid #bbf7d0' },
  error: { background: '#fef2f2', color: '#991b1b', padding: '0.875rem', borderRadius: '0.375rem', fontSize: '0.875rem', border: '1px solid #fecaca' },
  sectionTitle: { fontSize: '1.125rem', fontWeight: '600', color: '#171717', marginTop: '1.75rem', marginBottom: '1rem' },
  tableWrapper: { background: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', border: '1px solid #e5e5e5', overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#fafafa', borderBottom: '1px solid #e5e5e5' },
  th: { padding: '0.875rem 1rem', textAlign: 'center', fontWeight: '500', fontSize: '0.875rem', color: '#525252' },
  row: { borderBottom: '1px solid #f5f5f5' },
  td: { padding: '0.875rem 1rem', textAlign: 'center', fontSize: '0.875rem', color: '#404040' },
  badge: { color: '#fff', padding: '0.3rem 0.65rem', borderRadius: '0.3rem', fontSize: '0.75rem', fontWeight: '500', textTransform: 'uppercase' },
};

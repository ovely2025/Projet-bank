import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';

export default function Risk() {
  const [params] = useSearchParams();
  const [clientId, setClientId] = useState(params.get('clientId') || '1');
  const [mois, setMois] = useState('2025-03');
  const [score, setScore] = useState(null);
  const [bl32, setBl32] = useState([]);
  const [loading, setLoading] = useState({ score: false, bl32: false });

  const handleScore = async () => {
    setLoading({ ...loading, score: true });
    try {
      const { data } = await api.get(`/risk/score/${clientId}?mois=${mois}`);
      setScore(data);
    } catch (error) {
      alert('Erreur');
    }
    setLoading({ ...loading, score: false });
  };

  const handleBl32 = async () => {
    setLoading({ ...loading, bl32: true });
    try {
      const { data } = await api.get(`/risk/bl32?mois=${mois}`);
      setBl32(data);
    } catch (error) {
      alert('Erreur');
    }
    setLoading({ ...loading, bl32: false });
  };

  const statutColor = { SAIN: '#10b981', RETARD: '#f59e0b', DOUTEUX: '#ef4444' };

  return (
    <Layout>
      <div style={styles.header}>
        <h1 style={styles.title}>⚠️ Risque & Reporting</h1>
        <p style={styles.subtitle}>Analyse de risque et génération de rapports</p>
      </div>

      <div style={styles.grid}>
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>📊 Score de risque</h3>
          
          <div style={styles.inputGroup}>
            <label style={styles.label}>Client ID</label>
            <input style={styles.input} value={clientId} onChange={e => setClientId(e.target.value)} />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Mois</label>
            <input style={styles.input} value={mois} onChange={e => setMois(e.target.value)} type="month" />
          </div>

          <button style={styles.button} onClick={handleScore} disabled={loading.score}>
            {loading.score ? '⏳ Calcul...' : '🔍 Calculer'}
          </button>

          {score && (
            <div style={styles.scoreResult}>
              <div style={styles.scoreValue}>{score.score}/100</div>
              <div style={styles.scoreDetails}>
                <div style={styles.scoreItem}>
                  <span>Statut:</span>
                  <span style={{ ...styles.badge, background: statutColor[score.statut] }}>
                    {score.statut}
                  </span>
                </div>
                <div style={styles.scoreItem}>
                  <span>Provision:</span>
                  <span>{Number(score.provision).toLocaleString()} XAF</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div style={styles.card}>
          <h3 style={styles.cardTitle}>📋 Rapport BL32</h3>
          
          <div style={styles.inputGroup}>
            <label style={styles.label}>Mois</label>
            <input style={styles.input} value={mois} onChange={e => setMois(e.target.value)} type="month" />
          </div>

          <button style={styles.buttonSecondary} onClick={handleBl32} disabled={loading.bl32}>
            {loading.bl32 ? '⏳ Génération...' : '📄 Générer'}
          </button>
        </div>
      </div>

      {bl32.length > 0 && (
        <>
          <h2 style={styles.sectionTitle}>Rapport BL32 — {mois}</h2>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  <th style={styles.th}>Client</th>
                  <th style={styles.th}>Segment</th>
                  <th style={styles.th}>Exposition</th>
                  <th style={styles.th}>Provision</th>
                  <th style={styles.th}>Statut</th>
                  <th style={styles.th}>Score</th>
                </tr>
              </thead>
              <tbody>
                {bl32.map(r => (
                  <tr key={r.id} style={styles.row}>
                    <td style={styles.td}>{r.nom}</td>
                    <td style={styles.td}>{r.segment}</td>
                    <td style={styles.td}>{Number(r.exposition).toLocaleString()}</td>
                    <td style={styles.td}>{Number(r.provision).toLocaleString()}</td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, background: statutColor[r.statut] }}>
                        {r.statut}
                      </span>
                    </td>
                    <td style={styles.td}>{r.risk_score || '-'}</td>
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
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem', marginBottom: '1.75rem' },
  card: { background: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', display: 'flex', flexDirection: 'column', gap: '1.25rem', border: '1px solid #e5e5e5' },
  cardTitle: { fontSize: '1.125rem', fontWeight: '600', color: '#171717' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  label: { fontSize: '0.875rem', fontWeight: '500', color: '#404040' },
  input: { padding: '0.625rem 0.875rem', border: '1px solid #e5e5e5', borderRadius: '0.375rem', fontSize: '0.875rem', transition: 'all 0.2s', outline: 'none' },
  button: { padding: '0.625rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '0.375rem', cursor: 'pointer', fontWeight: '500', fontSize: '0.875rem', transition: 'all 0.2s' },
  buttonSecondary: { padding: '0.625rem', background: '#fafafa', color: '#525252', border: '1px solid #e5e5e5', borderRadius: '0.375rem', cursor: 'pointer', fontWeight: '500', fontSize: '0.875rem', transition: 'all 0.2s' },
  scoreResult: { marginTop: '0.5rem', padding: '1.25rem', background: '#fafafa', borderRadius: '0.375rem', border: '1px solid #e5e5e5' },
  scoreValue: { fontSize: '2rem', fontWeight: '600', color: '#2563eb', textAlign: 'center', marginBottom: '1rem' },
  scoreDetails: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  scoreItem: { display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#404040' },
  sectionTitle: { fontSize: '1.125rem', fontWeight: '600', color: '#171717', marginTop: '1.75rem', marginBottom: '1rem' },
  tableWrapper: { background: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', border: '1px solid #e5e5e5', overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#fafafa', borderBottom: '1px solid #e5e5e5' },
  th: { padding: '0.875rem 1rem', textAlign: 'center', fontWeight: '500', fontSize: '0.875rem', color: '#525252' },
  row: { borderBottom: '1px solid #f5f5f5' },
  td: { padding: '0.875rem 1rem', textAlign: 'center', fontSize: '0.875rem', color: '#404040' },
  badge: { color: '#fff', padding: '0.3rem 0.65rem', borderRadius: '0.3rem', fontSize: '0.75rem', fontWeight: '500', textTransform: 'uppercase' },
};

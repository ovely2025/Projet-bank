import { useState } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';

export default function Simulate() {
  const [form, setForm] = useState({ montant: 5000000, tauxAnnuel: 0.055, dureeMois: 60 });
  const [result, setResult] = useState(null);
  const [showTable, setShowTable] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/loans/simulate', {
        montant: Number(form.montant),
        tauxAnnuel: Number(form.tauxAnnuel),
        dureeMois: Number(form.dureeMois),
      });
      setResult(data);
      setShowTable(false);
    } catch (error) {
      alert('Erreur lors de la simulation');
    }
    setLoading(false);
  };

  return (
    <Layout>
      <div style={styles.header}>
        <h1 style={styles.title}>🧮 Simulation de prêt</h1>
        <p style={styles.subtitle}>Calculez les mensualités et le coût total</p>
      </div>

      <div style={styles.card}>
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Montant (XAF)</label>
            <input 
              style={styles.input} 
              type="number" 
              value={form.montant} 
              onChange={e => setForm({ ...form, montant: e.target.value })} 
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Taux annuel (ex: 0.055 = 5.5%)</label>
            <input 
              style={styles.input} 
              type="number" 
              step="0.001" 
              value={form.tauxAnnuel} 
              onChange={e => setForm({ ...form, tauxAnnuel: e.target.value })} 
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Durée (mois)</label>
            <input 
              style={styles.input} 
              type="number" 
              value={form.dureeMois} 
              onChange={e => setForm({ ...form, dureeMois: e.target.value })} 
              required
            />
          </div>

          <button style={styles.button} type="submit" disabled={loading}>
            {loading ? '⏳ Calcul...' : '🚀 Simuler'}
          </button>
        </form>

        {result && (
          <div style={styles.result}>
            <div style={styles.resultGrid}>
              <div style={styles.resultCard}>
                <div style={styles.resultLabel}>Mensualité</div>
                <div style={styles.resultValue}>{result.mensualite.toLocaleString()} XAF</div>
              </div>
              
              <div style={styles.resultCard}>
                <div style={styles.resultLabel}>Coût total</div>
                <div style={styles.resultValue}>{result.cout_total.toLocaleString()} XAF</div>
              </div>
              
              <div style={styles.resultCard}>
                <div style={styles.resultLabel}>Intérêts</div>
                <div style={styles.resultValue}>{result.cout_interets.toLocaleString()} XAF</div>
              </div>
            </div>

            <button style={styles.toggleButton} onClick={() => setShowTable(!showTable)}>
              {showTable ? '👁️ Masquer' : '📋 Voir'} le tableau d'amortissement
            </button>

            {showTable && (
              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.thead}>
                      <th style={styles.th}>#</th>
                      <th style={styles.th}>Mensualité</th>
                      <th style={styles.th}>Capital</th>
                      <th style={styles.th}>Intérêts</th>
                      <th style={styles.th}>CRD</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.echeances.map(e => (
                      <tr key={e.num} style={styles.row}>
                        <td style={styles.td}>{e.num}</td>
                        <td style={styles.td}>{e.mensualite.toLocaleString()}</td>
                        <td style={styles.td}>{e.capital.toLocaleString()}</td>
                        <td style={styles.td}>{e.interets.toLocaleString()}</td>
                        <td style={styles.td}>{e.capital_restant.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}

const styles = {
  header: { marginBottom: '1.5rem' },
  title: { fontSize: '1.5rem', fontWeight: '600', color: '#171717', marginBottom: '0.25rem' },
  subtitle: { color: '#737373', fontSize: '0.875rem' },
  card: { background: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', maxWidth: '650px', border: '1px solid #e5e5e5' },
  form: { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  label: { fontSize: '0.875rem', fontWeight: '500', color: '#404040' },
  input: { padding: '0.625rem 0.875rem', border: '1px solid #e5e5e5', borderRadius: '0.375rem', fontSize: '0.875rem', transition: 'all 0.2s', outline: 'none' },
  button: { padding: '0.625rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '500', transition: 'all 0.2s', marginTop: '0.5rem' },
  result: { borderTop: '1px solid #e5e5e5', paddingTop: '1.5rem', marginTop: '1.5rem' },
  resultGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' },
  resultCard: { background: '#fafafa', padding: '1.25rem', borderRadius: '0.375rem', textAlign: 'center', border: '1px solid #e5e5e5' },
  resultLabel: { fontSize: '0.8125rem', color: '#737373', marginBottom: '0.5rem', fontWeight: '500' },
  resultValue: { fontSize: '1.25rem', fontWeight: '600', color: '#171717' },
  toggleButton: { padding: '0.625rem 1rem', background: '#fafafa', color: '#525252', border: '1px solid #e5e5e5', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '500', width: '100%', transition: 'all 0.2s' },
  tableWrapper: { marginTop: '1.5rem', borderRadius: '0.375rem', overflow: 'hidden', border: '1px solid #e5e5e5' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#fafafa', borderBottom: '1px solid #e5e5e5' },
  th: { padding: '0.75rem', textAlign: 'center', fontWeight: '500', fontSize: '0.8125rem', color: '#525252' },
  row: { borderBottom: '1px solid #f5f5f5' },
  td: { padding: '0.75rem', textAlign: 'center', fontSize: '0.8125rem', color: '#404040' },
};

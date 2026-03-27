import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../api/axios';

export default function ClientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState(null);
  const [loans, setLoans] = useState([]);
  const [overdraft, setOverdraft] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadClientData();
  }, [id]);

  const loadClientData = async () => {
    try {
      const { data: clientData } = await api.get(`/clients/${id}`);
      setClient(clientData);

      const { data: loansData } = await api.get(`/clients/${id}/loans`);
      setLoans(loansData);

      try {
        const { data: overdraftData } = await api.get(`/clients/${id}/overdraft`);
        setOverdraft(overdraftData);
      } catch (err) {
        setOverdraft(null);
      }
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatMoney = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XAF',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getStatutColor = (statut) => {
    switch (statut) {
      case 'SAIN': return '#10b981';
      case 'RETARD': return '#f59e0b';
      case 'DOUTEUX': return '#ef4444';
      default: return '#737373';
    }
  };

  if (loading) {
    return (
      <Layout>
        <div style={styles.loading}>Chargement...</div>
      </Layout>
    );
  }

  if (!client) {
    return (
      <Layout>
        <div style={styles.error}>Client non trouvé</div>
      </Layout>
    );
  }

  const totalPrets = loans.reduce((sum, loan) => sum + parseFloat(loan.capital_restant || 0), 0);
  const totalRetard = loans.filter(l => l.statut === 'RETARD' || l.statut === 'DOUTEUX').length;

  return (
    <Layout>
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => navigate('/dashboard')}>
          ← Retour
        </button>
        <div>
          <h1 style={styles.title}>📁 {client.nom}</h1>
          <p style={styles.subtitle}>Dossier client #{client.id}</p>
        </div>
      </div>

      {/* Carte Client */}
      <div style={styles.clientCard}>
        <div style={styles.clientHeader}>
          <div>
            <h2 style={styles.clientName}>{client.nom}</h2>
            <span style={{...styles.badge, background: client.segment === 'ENTREPRISE' ? '#2563eb' : '#10b981'}}>
              {client.segment}
            </span>
          </div>
          <div style={styles.clientId}>ID: {client.id}</div>
        </div>

        <div style={styles.statsRow}>
          <div style={styles.statBox}>
            <div style={styles.statLabel}>💰 Total Engagements</div>
            <div style={styles.statValue}>{formatMoney(totalPrets)}</div>
          </div>
          <div style={styles.statBox}>
            <div style={styles.statLabel}>📊 Nombre de Prêts</div>
            <div style={styles.statValue}>{loans.length}</div>
          </div>
          <div style={styles.statBox}>
            <div style={styles.statLabel}>⚠️ Prêts en Retard</div>
            <div style={{...styles.statValue, color: totalRetard > 0 ? '#ef4444' : '#10b981'}}>
              {totalRetard}
            </div>
          </div>
        </div>
      </div>

      {/* Prêts */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>💰 Prêts ({loans.length})</h3>
        {loans.length === 0 ? (
          <div style={styles.emptyState}>Aucun prêt</div>
        ) : (
          <div style={styles.loansGrid}>
            {loans.map((loan) => (
              <div key={loan.id} style={styles.loanCard}>
                <div style={styles.loanHeader}>
                  <span style={styles.loanId}>Prêt #{loan.id}</span>
                  <span style={{...styles.statusBadge, background: getStatutColor(loan.statut)}}>
                    {loan.statut}
                  </span>
                </div>
                
                <div style={styles.loanDetails}>
                  <div style={styles.loanRow}>
                    <span style={styles.loanLabel}>Montant initial:</span>
                    <span style={styles.loanValue}>{formatMoney(loan.montant)}</span>
                  </div>
                  <div style={styles.loanRow}>
                    <span style={styles.loanLabel}>Capital restant:</span>
                    <span style={{...styles.loanValue, fontWeight: '600', color: '#2563eb'}}>
                      {formatMoney(loan.capital_restant)}
                    </span>
                  </div>
                  <div style={styles.loanRow}>
                    <span style={styles.loanLabel}>Taux:</span>
                    <span style={styles.loanValue}>{(loan.taux_annuel * 100).toFixed(2)}%</span>
                  </div>
                  <div style={styles.loanRow}>
                    <span style={styles.loanLabel}>Durée:</span>
                    <span style={styles.loanValue}>{loan.duree_mois} mois</span>
                  </div>
                  <div style={styles.loanRow}>
                    <span style={styles.loanLabel}>Date début:</span>
                    <span style={styles.loanValue}>{new Date(loan.date_debut).toLocaleDateString('fr-FR')}</span>
                  </div>
                  {loan.jours_retard > 0 && (
                    <div style={styles.loanRow}>
                      <span style={styles.loanLabel}>Jours de retard:</span>
                      <span style={{...styles.loanValue, color: '#ef4444', fontWeight: '600'}}>
                        {loan.jours_retard} jours
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Découvert */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>🏦 Découvert Autorisé</h3>
        {!overdraft ? (
          <div style={styles.emptyState}>Aucun découvert autorisé</div>
        ) : (
          <div style={styles.overdraftCard}>
            <div style={styles.overdraftGrid}>
              <div style={styles.overdraftItem}>
                <div style={styles.overdraftLabel}>Montant Autorisé</div>
                <div style={styles.overdraftValue}>{formatMoney(overdraft.montant_autorise)}</div>
              </div>
              <div style={styles.overdraftItem}>
                <div style={styles.overdraftLabel}>Montant Utilisé</div>
                <div style={styles.overdraftValue}>{formatMoney(overdraft.montant_utilise)}</div>
              </div>
              <div style={styles.overdraftItem}>
                <div style={styles.overdraftLabel}>Disponible</div>
                <div style={{...styles.overdraftValue, color: '#10b981'}}>
                  {formatMoney(overdraft.montant_autorise - overdraft.montant_utilise)}
                </div>
              </div>
              <div style={styles.overdraftItem}>
                <div style={styles.overdraftLabel}>Statut</div>
                <span style={{...styles.statusBadge, background: getStatutColor(overdraft.statut)}}>
                  {overdraft.statut}
                </span>
              </div>
            </div>
            
            {overdraft.jours_depassement > 0 && (
              <div style={styles.warningBox}>
                ⚠️ Dépassement de {overdraft.jours_depassement} jours
              </div>
            )}

            <div style={styles.progressBar}>
              <div 
                style={{
                  ...styles.progressFill,
                  width: `${Math.min((overdraft.montant_utilise / overdraft.montant_autorise) * 100, 100)}%`,
                  background: overdraft.montant_utilise > overdraft.montant_autorise ? '#ef4444' : '#2563eb'
                }}
              />
            </div>
            <div style={styles.progressLabel}>
              Utilisation: {((overdraft.montant_utilise / overdraft.montant_autorise) * 100).toFixed(1)}%
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={styles.actions}>
        <button style={styles.btnAction} onClick={() => navigate('/simulate')}>
          🧮 Simuler un Prêt
        </button>
        <button style={styles.btnAction} onClick={() => navigate('/risk')}>
          ⚠️ Analyser le Risque
        </button>
      </div>
    </Layout>
  );
}

const styles = {
  loading: { textAlign: 'center', padding: '2.5rem', color: '#737373', fontSize: '0.9375rem' },
  error: { textAlign: 'center', padding: '2.5rem', color: '#ef4444', fontSize: '0.9375rem' },
  header: { display: 'flex', alignItems: 'center', gap: '0.875rem', marginBottom: '1.5rem' },
  backBtn: { background: '#fafafa', border: '1px solid #e5e5e5', padding: '0.5rem 0.875rem', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '500', transition: 'all 0.2s' },
  title: { fontSize: '1.5rem', fontWeight: '600', color: '#171717', marginBottom: '0.25rem' },
  subtitle: { fontSize: '0.875rem', color: '#737373' },
  clientCard: { background: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', marginBottom: '1.5rem', border: '1px solid #e5e5e5' },
  clientHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.875rem' },
  clientName: { fontSize: '1.25rem', fontWeight: '600', color: '#171717', margin: '0 0 0.5rem 0' },
  clientId: { color: '#737373', fontSize: '0.875rem', fontWeight: '500' },
  badge: { display: 'inline-block', padding: '0.3rem 0.65rem', borderRadius: '0.3rem', color: '#fff', fontSize: '0.75rem', fontWeight: '500', textTransform: 'uppercase' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' },
  statBox: { background: '#fafafa', padding: '1.25rem', borderRadius: '0.375rem', textAlign: 'center', border: '1px solid #e5e5e5' },
  statLabel: { color: '#737373', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: '500' },
  statValue: { fontSize: '1.5rem', fontWeight: '600', color: '#171717' },
  section: { marginBottom: '1.5rem' },
  sectionTitle: { fontSize: '1.125rem', fontWeight: '600', color: '#171717', marginBottom: '1rem' },
  emptyState: { background: '#fafafa', padding: '2rem', borderRadius: '0.375rem', textAlign: 'center', color: '#737373', border: '1px solid #e5e5e5', fontSize: '0.875rem' },
  loansGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' },
  loanCard: { background: 'white', padding: '1.25rem', borderRadius: '0.5rem', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', border: '1px solid #e5e5e5' },
  loanHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.875rem', borderBottom: '1px solid #f5f5f5' },
  loanId: { fontWeight: '600', color: '#171717', fontSize: '0.9375rem' },
  statusBadge: { padding: '0.3rem 0.65rem', borderRadius: '0.3rem', color: '#fff', fontSize: '0.75rem', fontWeight: '500', textTransform: 'uppercase' },
  loanDetails: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  loanRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  loanLabel: { color: '#737373', fontSize: '0.875rem' },
  loanValue: { color: '#404040', fontSize: '0.875rem', fontWeight: '500' },
  overdraftCard: { background: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', border: '1px solid #e5e5e5' },
  overdraftGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' },
  overdraftItem: { textAlign: 'center' },
  overdraftLabel: { color: '#737373', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: '500' },
  overdraftValue: { fontSize: '1.25rem', fontWeight: '600', color: '#171717' },
  warningBox: { background: '#fef2f2', color: '#991b1b', padding: '0.875rem', borderRadius: '0.375rem', marginBottom: '1rem', textAlign: 'center', fontSize: '0.875rem', border: '1px solid #fecaca', fontWeight: '500' },
  progressBar: { background: '#f5f5f5', height: '16px', borderRadius: '0.375rem', overflow: 'hidden', marginBottom: '0.5rem', border: '1px solid #e5e5e5' },
  progressFill: { height: '100%', transition: 'width 0.3s ease' },
  progressLabel: { textAlign: 'center', color: '#737373', fontSize: '0.875rem', fontWeight: '500' },
  actions: { display: 'flex', gap: '0.875rem', justifyContent: 'center', marginTop: '1.5rem', flexWrap: 'wrap' },
  btnAction: { background: '#fafafa', color: '#525252', border: '1px solid #e5e5e5', padding: '0.625rem 1rem', borderRadius: '0.375rem', fontSize: '0.875rem', cursor: 'pointer', fontWeight: '500', transition: 'all 0.2s' }
};

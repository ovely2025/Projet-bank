import { useState } from 'react';
import Layout from '../components/Layout';
import api from '../api/axios';

export default function ImportData() {
  const [files, setFiles] = useState({
    clients: null,
    loans: null,
    accounts: null,
    overdrafts: null
  });
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const handleFileChange = (type, e) => {
    const file = e.target.files[0];
    if (file && file.type === 'text/csv') {
      setFiles({ ...files, [type]: file });
      setError('');
    } else {
      setError('Veuillez sélectionner un fichier CSV valide');
    }
  };

  const handleImport = async () => {
    if (!files.clients) {
      setError('Le fichier clients.csv est obligatoire');
      return;
    }

    setUploading(true);
    setError('');
    setResults(null);

    try {
      const formData = new FormData();
      if (files.clients) formData.append('clients', files.clients);
      if (files.loans) formData.append('loans', files.loans);
      if (files.accounts) formData.append('accounts', files.accounts);
      if (files.overdrafts) formData.append('overdrafts', files.overdrafts);

      const { data } = await api.post('/admin/import-data', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setResults(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de l\'import');
    } finally {
      setUploading(false);
    }
  };

  const downloadTemplate = (type) => {
    const templates = {
      clients: 'nom,segment\n"Entreprise ABC",ENTREPRISE\n"Jean Dupont",PARTICULIER',
      loans: 'client_id,montant,taux_annuel,duree_mois,date_debut,capital_restant,jours_retard,statut\n1,5000000,0.055,60,2024-01-15,4200000,0,SAIN',
      accounts: 'client_id,numero,solde,devise\n1,SN001234567890,-500000,XOF',
      overdrafts: 'client_id,account_id,montant_autorise,montant_utilise,date_debut,date_fin,jours_depassement,statut\n1,1,1000000,500000,2025-01-01,2025-12-31,0,SAIN'
    };

    const blob = new Blob([templates[type]], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `template_${type}.csv`;
    a.click();
  };

  return (
    <Layout>
      <div style={styles.container}>
        <h1 style={styles.title}>📥 Import de Données</h1>
        <p style={styles.subtitle}>Importez vos données bancaires depuis des fichiers CSV</p>

        {error && <div style={styles.error}>{error}</div>}
        {results && (
          <div style={styles.successBox}>
            <div style={styles.successHeader}>
              <h2 style={styles.successTitle}>✅ Import Réussi !</h2>
              <p style={styles.successSubtitle}>Vos données ont été importées avec succès</p>
            </div>
            
            <div style={styles.statsGrid}>
              <div style={styles.statCard}>
                <div style={styles.statNumber}>{results.clients || 0}</div>
                <div style={styles.statLabel}>Clients</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statNumber}>{results.loans || 0}</div>
                <div style={styles.statLabel}>Prêts</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statNumber}>{results.accounts || 0}</div>
                <div style={styles.statLabel}>Comptes</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statNumber}>{results.overdrafts || 0}</div>
                <div style={styles.statLabel}>Découverts</div>
              </div>
            </div>

            <div style={styles.actionButtons}>
              <button 
                style={styles.btnPrimary} 
                onClick={() => window.location.href = '/dashboard'}
              >
                📊 Voir les Clients
              </button>
              <button 
                style={styles.btnSecondary} 
                onClick={() => window.location.href = '/loans'}
              >
                💰 Voir les Prêts
              </button>
              <button 
                style={styles.btnSecondary} 
                onClick={() => {
                  setResults(null);
                  setFiles({ clients: null, loans: null, accounts: null, overdrafts: null });
                }}
              >
                🔄 Nouvel Import
              </button>
            </div>

            <div style={styles.infoBox}>
              <p style={styles.infoText}>
                💡 <strong>Prochaines étapes :</strong>
              </p>
              <ul style={styles.infoList}>
                <li>Consultez vos clients dans le tableau de bord</li>
                <li>Vérifiez les prêts et leurs échéances</li>
                <li>Lancez une extraction mensuelle pour calculer les provisions</li>
                <li>Analysez les risques de votre portefeuille</li>
              </ul>
            </div>
          </div>
        )}

        <div style={styles.grid}>
          {/* Clients */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>1️⃣ Clients (Obligatoire)</h3>
            <p style={styles.cardDesc}>Liste de vos clients</p>
            <button style={styles.btnTemplate} onClick={() => downloadTemplate('clients')}>
              📄 Télécharger le modèle
            </button>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => handleFileChange('clients', e)}
              style={styles.fileInput}
            />
            {files.clients && <p style={styles.fileName}>✅ {files.clients.name}</p>}
          </div>

          {/* Loans */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>2️⃣ Prêts (Optionnel)</h3>
            <p style={styles.cardDesc}>Liste des prêts accordés</p>
            <button style={styles.btnTemplate} onClick={() => downloadTemplate('loans')}>
              📄 Télécharger le modèle
            </button>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => handleFileChange('loans', e)}
              style={styles.fileInput}
            />
            {files.loans && <p style={styles.fileName}>✅ {files.loans.name}</p>}
          </div>

          {/* Accounts */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>3️⃣ Comptes (Optionnel)</h3>
            <p style={styles.cardDesc}>Comptes bancaires des clients</p>
            <button style={styles.btnTemplate} onClick={() => downloadTemplate('accounts')}>
              📄 Télécharger le modèle
            </button>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => handleFileChange('accounts', e)}
              style={styles.fileInput}
            />
            {files.accounts && <p style={styles.fileName}>✅ {files.accounts.name}</p>}
          </div>

          {/* Overdrafts */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>4️⃣ Découverts (Optionnel)</h3>
            <p style={styles.cardDesc}>Autorisations de découvert</p>
            <button style={styles.btnTemplate} onClick={() => downloadTemplate('overdrafts')}>
              📄 Télécharger le modèle
            </button>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => handleFileChange('overdrafts', e)}
              style={styles.fileInput}
            />
            {files.overdrafts && <p style={styles.fileName}>✅ {files.overdrafts.name}</p>}
          </div>
        </div>

        <div style={styles.actions}>
          <button
            style={styles.btnImport}
            onClick={handleImport}
            disabled={uploading || !files.clients}
          >
            {uploading ? '⏳ Import en cours...' : '🚀 Importer les données'}
          </button>
        </div>

        <div style={styles.help}>
          <h3>📋 Instructions</h3>
          <ol>
            <li>Téléchargez les modèles CSV pour chaque type de données</li>
            <li>Remplissez les fichiers avec vos données bancaires</li>
            <li>Sélectionnez les fichiers ci-dessus</li>
            <li>Cliquez sur "Importer les données"</li>
          </ol>
          <p><strong>Note:</strong> Seul le fichier clients.csv est obligatoire. Les autres sont optionnels.</p>
        </div>
      </div>
    </Layout>
  );
}

const styles = {
  container: { maxWidth: '1200px', margin: '0 auto' },
  title: { fontSize: '1.5rem', color: '#171717', marginBottom: '0.25rem', fontWeight: '600' },
  subtitle: { color: '#737373', marginBottom: '1.5rem', fontSize: '0.875rem' },
  error: { background: '#fef2f2', color: '#991b1b', padding: '0.875rem', borderRadius: '0.375rem', marginBottom: '1rem', fontSize: '0.875rem', border: '1px solid #fecaca' },
  successBox: { background: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', marginBottom: '1.5rem', border: '1px solid #e5e5e5' },
  successHeader: { textAlign: 'center', marginBottom: '1.5rem' },
  successTitle: { fontSize: '1.5rem', color: '#166534', marginBottom: '0.5rem', fontWeight: '600' },
  successSubtitle: { color: '#737373', fontSize: '0.875rem' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem', marginBottom: '1.5rem' },
  statCard: { background: '#fafafa', padding: '1.25rem', borderRadius: '0.375rem', textAlign: 'center', border: '1px solid #e5e5e5' },
  statNumber: { fontSize: '2rem', fontWeight: '600', marginBottom: '0.25rem', color: '#171717' },
  statLabel: { fontSize: '0.875rem', color: '#737373', fontWeight: '500' },
  actionButtons: { display: 'flex', gap: '0.75rem', justifyContent: 'center', marginBottom: '1.5rem', flexWrap: 'wrap' },
  btnPrimary: { background: '#2563eb', color: '#fff', border: 'none', padding: '0.625rem 1rem', borderRadius: '0.375rem', fontSize: '0.875rem', cursor: 'pointer', fontWeight: '500', transition: 'all 0.2s' },
  btnSecondary: { background: '#fafafa', color: '#525252', border: '1px solid #e5e5e5', padding: '0.625rem 1rem', borderRadius: '0.375rem', fontSize: '0.875rem', cursor: 'pointer', fontWeight: '500', transition: 'all 0.2s' },
  infoBox: { background: '#f0fdf4', padding: '1.25rem', borderRadius: '0.375rem', border: '1px solid #bbf7d0' },
  infoText: { color: '#166534', marginBottom: '0.75rem', fontWeight: '500', fontSize: '0.875rem' },
  infoList: { color: '#166534', marginLeft: '1.5rem', lineHeight: '1.75', fontSize: '0.875rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginBottom: '1.5rem' },
  card: { background: 'white', padding: '1.25rem', borderRadius: '0.5rem', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', border: '1px solid #e5e5e5' },
  cardTitle: { fontSize: '1rem', color: '#171717', marginBottom: '0.5rem', fontWeight: '600' },
  cardDesc: { color: '#737373', fontSize: '0.875rem', marginBottom: '1rem' },
  btnTemplate: { background: '#fafafa', color: '#525252', border: '1px solid #e5e5e5', padding: '0.625rem 0.875rem', borderRadius: '0.375rem', cursor: 'pointer', marginBottom: '0.875rem', width: '100%', fontWeight: '500', transition: 'all 0.2s', fontSize: '0.875rem' },
  fileInput: { width: '100%', padding: '0.625rem', border: '1px dashed #d1d5db', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.875rem' },
  fileName: { color: '#10b981', fontSize: '0.875rem', marginTop: '0.625rem', fontWeight: '500' },
  actions: { textAlign: 'center', marginBottom: '1.5rem' },
  btnImport: { background: '#2563eb', color: '#fff', border: 'none', padding: '0.75rem 1.5rem', borderRadius: '0.375rem', fontSize: '0.9375rem', cursor: 'pointer', fontWeight: '500', transition: 'all 0.2s', disabled: { opacity: 0.5, cursor: 'not-allowed' } },
  help: { background: 'white', padding: '1.5rem', borderRadius: '0.5rem', color: '#404040', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', border: '1px solid #e5e5e5', fontSize: '0.875rem' }
};

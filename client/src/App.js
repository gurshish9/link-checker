import React, { useState } from 'react';

const statusStyles = {
  working: { bg: '#dcfce7', color: '#166534', label: 'Working', icon: '✅' },
  broken: { bg: '#fee2e2', color: '#991b1b', label: 'Broken', icon: '❌' },
  restricted: { bg: '#fef3c7', color: '#92400e', label: 'Restricted', icon: '🔒' },
  timeout: { bg: '#ffedd5', color: '#9a3412', label: 'Timeout', icon: '⏳' },
  invalid: { bg: '#f3e8ff', color: '#6b21a8', label: 'Invalid', icon: '⚠️' },
  failed: { bg: '#fee2e2', color: '#991b1b', label: 'Failed', icon: '❌' },
  redirect: { bg: '#e0f2fe', color: '#075985', label: 'Redirect', icon: '↪️' },
};

function App() {
  const [input, setInput] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => setInput(event.target.result);
    reader.readAsText(file);
  };

  const handleCheck = async () => {
    const urls = input.split('\n').map((u) => u.trim()).filter(Boolean);
    if (urls.length === 0) return alert('Please enter at least one URL');

    setLoading(true);
    setReport(null);

    try {
      const response = await fetch('http://localhost:3001/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ urls }),
      });
      if (!response.ok) throw new Error('Server error');
      const data = await response.json();
      setReport(data);
    } catch (err) {
      alert('Failed to connect to backend. Is the server running on port 3001?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <header style={styles.header}>
          <h1 style={styles.title}>🔗 Link Checker</h1>
          <p style={styles.subtitle}>
            Paste URLs below or upload a .txt file to verify their status.
          </p>
        </header>

        <div style={styles.card}>
          <textarea
            rows={7}
            style={styles.textarea}
            placeholder={'https://google.com\nhttps://httpstat.us/404\nnot-a-valid-url'}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />

          <div style={styles.actions}>
            <label style={styles.fileLabel}>
              📁 Upload .txt
              <input type="file" accept=".txt" onChange={handleFileUpload} style={{ display: 'none' }} />
            </label>

            <button
              onClick={handleCheck}
              disabled={loading}
              style={{ ...styles.button, opacity: loading ? 0.7 : 1 }}
            >
              {loading ? 'Checking...' : 'Check Links'}
            </button>
          </div>
        </div>

        {report && (
          <>
            <div style={styles.summaryGrid}>
              <SummaryCard label="Total Checked" value={report.summary.total} color="#334155" />
              <SummaryCard label="Working" value={report.summary.working} color="#166534" />
              <SummaryCard label="Broken" value={report.summary.broken} color="#991b1b" />
              <SummaryCard label="Invalid" value={report.summary.invalid} color="#6b21a8" />
              <SummaryCard label="Timeout" value={report.summary.timeout} color="#9a3412" />
              <SummaryCard label="Restricted" value={report.summary.restricted} color="#92400e" />
              <SummaryCard label="Duplicates Skipped" value={report.summary.duplicatesSkipped} color="#475569" />
            </div>

            <div style={styles.card}>
              <h2 style={styles.sectionTitle}>Detailed Results</h2>
              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>URL</th>
                      <th style={styles.th}>Status</th>
                      <th style={styles.th}>Code</th>
                      <th style={styles.th}>Explanation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.results.map((r, i) => {
                      const badge = statusStyles[r.status] || statusStyles.failed;
                      return (
                        <tr key={i} style={styles.tr}>
                          <td style={styles.tdUrl}>
                            <a href={r.url} target="_blank" rel="noreferrer" style={styles.link}>
                              {r.url}
                            </a>
                          </td>
                          <td style={styles.td}>
                            <span style={{ ...styles.badge, backgroundColor: badge.bg, color: badge.color }}>
                              {badge.icon} {badge.label}
                            </span>
                          </td>
                          <td style={styles.td}>{r.code ?? '—'}</td>
                          <td style={styles.td}>{r.message}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function SummaryCard({ label, value, color }) {
  return (
    <div style={styles.summaryCard}>
      <div style={{ ...styles.summaryValue, color }}>{value}</div>
      <div style={styles.summaryLabel}>{label}</div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    padding: '2rem 1rem',
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    boxSizing: 'border-box',
  },
  container: {
    maxWidth: 950,
    margin: '0 auto',
  },
  header: {
    marginBottom: '1.5rem',
  },
  title: {
    margin: 0,
    fontSize: '1.8rem',
    color: '#0f172a',
  },
  subtitle: {
    margin: '6px 0 0',
    color: '#64748b',
    fontSize: '0.95rem',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: '1.25rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)',
    marginBottom: '1.5rem',
  },
  textarea: {
    width: '100%',
    padding: '12px',
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    fontFamily: 'monospace',
    boxSizing: 'border-box',
    resize: 'vertical',
    outline: 'none',
  },
  actions: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '1rem',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  fileLabel: {
    display: 'inline-block',
    padding: '9px 14px',
    backgroundColor: '#f1f5f9',
    border: '1px solid #cbd5e1',
    borderRadius: 8,
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 500,
    color: '#334155',
  },
  button: {
    padding: '10px 20px',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: 8,
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  summaryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
    gap: '12px',
    marginBottom: '1.5rem',
  },
  summaryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: '14px',
    boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
    textAlign: 'center',
    border: '1px solid #e2e8f0',
  },
  summaryValue: {
    fontSize: '1.6rem',
    fontWeight: 700,
    lineHeight: 1.2,
  },
  summaryLabel: {
    fontSize: '0.78rem',
    color: '#64748b',
    marginTop: 4,
    fontWeight: 500,
  },
  sectionTitle: {
    marginTop: 0,
    marginBottom: '1rem',
    fontSize: '1.1rem',
    color: '#1e293b',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '14px',
  },
  th: {
    textAlign: 'left',
    padding: '10px 8px',
    borderBottom: '2px solid #e2e8f0',
    color: '#475569',
    fontWeight: 600,
  },
  tr: {
    borderBottom: '1px solid #f1f5f9',
  },
  td: {
    padding: '10px 8px',
    color: '#334155',
    verticalAlign: 'middle',
  },
  tdUrl: {
    padding: '10px 8px',
    maxWidth: 320,
    wordBreak: 'break-all',
    fontFamily: 'monospace',
    fontSize: '13px',
  },
  link: {
    color: '#2563eb',
    textDecoration: 'none',
  },
  badge: {
    display: 'inline-block',
    padding: '3px 9px',
    borderRadius: 999,
    fontSize: '12px',
    fontWeight: 600,
    whiteSpace: 'nowrap',
  },
};

export default App;
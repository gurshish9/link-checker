import React, { useState } from 'react';

function App() {
  const [input, setInput] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  // Read uploaded .txt file into the textarea
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setInput(event.target.result);
    };
    reader.readAsText(file);
  };

  // Call the backend to check links
  const handleCheck = async () => {
    const urls = input
      .split('\n')
      .map((u) => u.trim())
      .filter(Boolean);

    if (urls.length === 0) {
      alert('Please enter at least one URL');
      return;
    }

    setLoading(true);
    setReport(null);

    try {
      const response = await fetch('http://localhost:3001/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ urls })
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
    <div style={{ maxWidth: 850, margin: '2rem auto', fontFamily: 'sans-serif', padding: '0 1rem' }}>
      <h1>Link Checker</h1>
      <p style={{ color: '#555' }}>
        Paste a list of URLs (one per line) or upload a .txt file.
      </p>

      <textarea
        rows={8}
        style={{ width: '100%', padding: 10, fontSize: 14, boxSizing: 'border-box' }}
        placeholder="https://google.com&#10;https://example.com/404&#10;not-a-url"
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />

      <div style={{ margin: '12px 0', display: 'flex', gap: 12, alignItems: 'center' }}>
        <input type="file" accept=".txt" onChange={handleFileUpload} />
        <button
          onClick={handleCheck}
          disabled={loading}
          style={{ padding: '8px 16px', cursor: 'pointer' }}
        >
          {loading ? 'Checking...' : 'Check Links'}
        </button>
      </div>

      {report && (
        <>
          <h2>Summary</h2>
          <div style={{ background: '#f4f4f4', padding: 12, borderRadius: 6 }}>
            <div>Total checked: {report.summary.total}</div>
            <div>✅ Working: {report.summary.working}</div>
            <div>❌ Broken: {report.summary.broken}</div>
            <div>⚠️ Invalid: {report.summary.invalid}</div>
            <div>⏳ Timeout: {report.summary.timeout}</div>
            <div>🔒 Restricted: {report.summary.restricted}</div>
            <div>🔁 Duplicates skipped: {report.summary.duplicatesSkipped}</div>
          </div>

          <h2 style={{ marginTop: 24 }}>Detailed Results</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '2px solid #ccc' }}>
                <th style={{ padding: 8 }}>URL</th>
                <th style={{ padding: 8 }}>Status</th>
                <th style={{ padding: 8 }}>Code</th>
                <th style={{ padding: 8 }}>Explanation</th>
              </tr>
            </thead>
            <tbody>
              {report.results.map((r, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: 8, wordBreak: 'break-all' }}>{r.url}</td>
                  <td style={{ padding: 8 }}>{r.status}</td>
                  <td style={{ padding: 8 }}>{r.code ?? '-'}</td>
                  <td style={{ padding: 8 }}>{r.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}

export default App;
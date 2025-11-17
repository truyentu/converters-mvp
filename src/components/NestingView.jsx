/**
 * Nesting View Component
 *
 * Iframe integration with sparroWASM demo for nesting preview
 */

import React, { useState, useEffect, useRef } from 'react';
import { prepareForIframe } from '../utils/sparrowTransformer';
import './NestingView.css';

const SPARROWASM_URL = 'https://jeroengar.github.io/sparroWASM/';

function NestingView({ json }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Prepare JSON for iframe
  const sparrowJsonString = prepareForIframe(json);

  const handleStartNesting = () => {
    setLoading(true);
    setError(null);

    try {
      // Copy JSON to clipboard for user to paste into sparroWASM
      navigator.clipboard.writeText(sparrowJsonString)
        .then(() => {
          console.log('JSON copied to clipboard');
          // Open sparroWASM in new tab
          window.open(SPARROWASM_URL, '_blank');
          setLoading(false);
          // Show success message
          alert('✅ JSON copied to clipboard!\n\nIn the sparroWASM tab that just opened:\n1. Click "Upload JSON"\n2. Paste from clipboard (Ctrl+V)\n3. Click "Run Optimizer"');
        })
        .catch(err => {
          console.warn('Could not copy to clipboard:', err);
          setError('Could not copy to clipboard. Please copy manually.');
          setLoading(false);
        });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleDownloadForNesting = () => {
    // Create a blob and download
    const blob = new Blob([sparrowJsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nesting_${json.name || 'problem'}_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="nesting-view">
      <div className="nesting-header">
        <h3>Nesting Preview</h3>
        <div className="nesting-actions">
          <button
            className="action-btn"
            onClick={handleDownloadForNesting}
            title="Download JSON for nesting"
          >
            💾 Download JSON
          </button>
          <button
            className="action-btn primary"
            onClick={handleStartNesting}
            disabled={loading}
          >
            {loading ? '⏳ Loading...' : '🚀 Open sparroWASM'}
          </button>
        </div>
      </div>

      {error && (
        <div className="nesting-error">
          <p>⚠️ Error: {error}</p>
        </div>
      )}

      <div className="nesting-instructions">
        <div className="instruction-card">
          <h4>📦 How to Run Nesting</h4>
          <ol>
            <li>
              <strong>Click "Open sparroWASM"</strong> - This will copy the JSON and open a new tab
            </li>
            <li>
              <strong>In sparroWASM tab:</strong> Click "Upload JSON" or paste from clipboard (Ctrl+V)
            </li>
            <li>
              <strong>Configure settings:</strong> Adjust nesting parameters if needed
            </li>
            <li>
              <strong>Run nesting:</strong> Click "Run Optimizer" to start
            </li>
            <li>
              <strong>Download SVG:</strong> Get the nested layout for production
            </li>
          </ol>
          <p className="preview-note">
            ℹ️ Note: sparroWASM requires cross-origin isolation (COOP/COEP headers) which is not available in iframe mode.
            Opening in a new tab provides full functionality.
          </p>
        </div>

        <div className="instruction-card">
          <h4>⚙️ Problem Summary</h4>
          <div className="problem-stats">
            <div className="stat-row">
              <span>Problem Name:</span>
              <strong>{json.name}</strong>
            </div>
            <div className="stat-row">
              <span>Items to Nest:</span>
              <strong>{json.items?.length || 0}</strong>
            </div>
            <div className="stat-row">
              <span>Total Parts:</span>
              <strong>{json.items?.reduce((sum, item) => sum + (item.demand || 1), 0) || 0}</strong>
            </div>
            <div className="stat-row">
              <span>Strip Height:</span>
              <strong>{json.strip_height} mm</strong>
            </div>
          </div>
        </div>

        <div className="instruction-card">
          <h4>📋 JSON Preview</h4>
          <pre className="json-preview-small">
            <code>{sparrowJsonString.slice(0, 500)}...</code>
          </pre>
          <div className="json-actions">
            <button
              className="action-btn"
              onClick={() => {
                navigator.clipboard.writeText(sparrowJsonString);
                alert('✅ JSON copied to clipboard!');
              }}
            >
              📋 Copy JSON
            </button>
            <p className="preview-note">
              This JSON is formatted for sparroWASM with proper float notation
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NestingView;

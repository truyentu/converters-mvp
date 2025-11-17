/**
 * JSON Preview Component
 *
 * Displays the generated JSON with syntax highlighting
 * Provides download and copy functionality
 */

import React, { useState } from 'react';
import { getJsonStats, stringifySparrowJson } from '../core/jsonFormatter';
import './JsonPreview.css';

function JsonPreview({ json, onDownload, onCopy }) {
  const [compact, setCompact] = useState(false);

  // CRITICAL: Use stringifySparrowJson for float notation display
  const jsonString = compact
    ? stringifySparrowJson(json, 0)
    : stringifySparrowJson(json, 2);

  const stats = getJsonStats(json);

  return (
    <div className="json-preview">
      <div className="preview-header">
        <h3>Generated JSON</h3>

        <div className="preview-actions">
          <button
            className="action-btn"
            onClick={() => setCompact(!compact)}
            title={compact ? 'Pretty print' : 'Compact'}
          >
            {compact ? '📄' : '📋'}
          </button>

          <button
            className="action-btn"
            onClick={onCopy}
            title="Copy to clipboard"
          >
            📋 Copy
          </button>

          <button
            className="action-btn primary"
            onClick={onDownload}
            title="Download JSON file"
          >
            💾 Download
          </button>
        </div>
      </div>

      <div className="preview-stats">
        <div className="stat-item">
          <span className="stat-label">Items:</span>
          <span className="stat-value">{stats.itemCount}</span>
        </div>

        <div className="stat-item">
          <span className="stat-label">Total Points:</span>
          <span className="stat-value">{stats.totalPoints.toLocaleString()}</span>
        </div>

        <div className="stat-item">
          <span className="stat-label">Total Demand:</span>
          <span className="stat-value">{stats.totalDemand}</span>
        </div>

        <div className="stat-item">
          <span className="stat-label">Strip Height:</span>
          <span className="stat-value">{stats.stripHeight} mm</span>
        </div>

        <div className="stat-item">
          <span className="stat-label">Problem:</span>
          <span className="stat-value">{stats.problemName}</span>
        </div>

        <div className="stat-item">
          <span className="stat-label">File Size:</span>
          <span className="stat-value">{stats.fileSize.formatted}</span>
        </div>
      </div>

      <div className="json-content-wrapper">
        <pre className="json-content">
          <code>{jsonString}</code>
        </pre>
      </div>

      <div className="preview-footer">
        <p className="next-step">
          ✅ Next: Upload this JSON to{' '}
          <a
            href="https://jeroengar.github.io/sparroWASM/"
            target="_blank"
            rel="noopener noreferrer"
          >
            sparroWASM web demo
          </a>
          {' '}to test nesting
        </p>
      </div>
    </div>
  );
}

export default JsonPreview;

/**
 * Conversion Status Component
 *
 * Displays conversion results, errors, and warnings
 */

import React, { useState } from 'react';
import './ConversionStatus.css';

function ConversionStatus({ result, filesCount }) {
  const [showErrors, setShowErrors] = useState(true);
  const [showWarnings, setShowWarnings] = useState(true);

  if (!result) return null;

  const { success, stats, errors = [], warnings = [] } = result;

  return (
    <div className={`conversion-status ${success ? 'success' : 'error'}`}>
      <div className="status-header">
        <div className="status-icon">
          {success ? '✓' : '✗'}
        </div>

        <div className="status-message">
          <h3>
            {success
              ? 'Conversion Successful'
              : 'Conversion Failed'}
          </h3>

          {stats && (
            <p>
              {stats.successfulFiles} of {filesCount} files converted successfully
            </p>
          )}
        </div>
      </div>

      {errors.length > 0 && (
        <div className="status-section">
          <div
            className="section-header clickable"
            onClick={() => setShowErrors(!showErrors)}
          >
            <span className={`expand-icon ${showErrors ? 'expanded' : ''}`}>▼</span>
            <h4>Errors ({errors.length})</h4>
          </div>

          {showErrors && (
            <ul className="error-list">
              {errors.map((error, index) => (
                <li key={index} className="error-item">
                  <strong>{error.file || 'Unknown'}:</strong>
                  <span className="error-stage">[{error.stage}]</span>
                  {error.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {warnings.length > 0 && (
        <div className="status-section">
          <div
            className="section-header clickable"
            onClick={() => setShowWarnings(!showWarnings)}
          >
            <span className={`expand-icon ${showWarnings ? 'expanded' : ''}`}>▼</span>
            <h4>Warnings ({warnings.length})</h4>
          </div>

          {showWarnings && (
            <ul className="warning-list">
              {warnings.map((warning, index) => (
                <li key={index} className="warning-item">
                  <strong>{warning.file || 'Unknown'}:</strong>
                  {warning.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {success && stats && (
        <div className="status-stats">
          <div className="stat">
            <span className="stat-label">Total Items:</span>
            <span className="stat-value">{stats.totalItems}</span>
          </div>

          <div className="stat">
            <span className="stat-label">Failed:</span>
            <span className="stat-value">{stats.failedFiles}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default ConversionStatus;

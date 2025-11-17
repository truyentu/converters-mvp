/**
 * Settings Component
 *
 * Configuration panel for conversion settings
 * Updated for sparroWASM strip packing format
 */

import React, { useState } from 'react';
import './Settings.css';

function Settings({ settings, onChange }) {
  const [expanded, setExpanded] = useState(false);

  const handleChange = (field, value) => {
    const newSettings = { ...settings, [field]: value };
    onChange(newSettings);
  };

  const handleNumberChange = (field, value) => {
    const num = parseFloat(value);
    if (!isNaN(num) && num > 0) {
      handleChange(field, num);
    }
  };

  return (
    <div className="settings">
      <div className="settings-header" onClick={() => setExpanded(!expanded)}>
        <h3>Settings</h3>
        <span className={`expand-icon ${expanded ? 'expanded' : ''}`}>▼</span>
      </div>

      {expanded && (
        <div className="settings-content">
          <div className="settings-section">
            <h4>Strip Size (Strip Packing)</h4>

            <div className="input-group">
              <label>
                Strip Height (mm)
                <input
                  type="number"
                  value={settings.stripHeight}
                  onChange={(e) => handleNumberChange('stripHeight', e.target.value)}
                  min="100"
                  step="100"
                />
              </label>
              <span className="input-hint">Width is unlimited in strip packing</span>
            </div>

            <div className="input-group">
              <label>
                Problem Name
                <input
                  type="text"
                  value={settings.problemName || 'dxf_conversion'}
                  onChange={(e) => handleChange('problemName', e.target.value)}
                  placeholder="problem_name"
                />
              </label>
              <span className="input-hint">Identifier for the nesting problem</span>
            </div>
          </div>

          <div className="settings-section">
            <h4>Nesting Settings</h4>

            <div className="input-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  checked={settings.allowRotations}
                  onChange={(e) => handleChange('allowRotations', e.target.checked)}
                />
                Allow Rotations (0°, 90°, 180°, 270°)
              </label>
            </div>
          </div>

          <div className="settings-section">
            <h4>Conversion Settings</h4>

            <div className="input-group">
              <label>
                Arc Segments
                <input
                  type="number"
                  value={settings.arcSegments}
                  onChange={(e) => handleNumberChange('arcSegments', e.target.value)}
                  min="4"
                  max="64"
                  step="4"
                />
              </label>
              <span className="input-hint">Higher = smoother curves, larger file</span>
            </div>

            <div className="input-group">
              <label>
                Tolerance (mm)
                <input
                  type="number"
                  value={settings.tolerance}
                  onChange={(e) => handleNumberChange('tolerance', e.target.value)}
                  min="0.01"
                  max="1"
                  step="0.01"
                />
              </label>
              <span className="input-hint">Point matching tolerance</span>
            </div>

            <div className="input-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  checked={settings.autoClose}
                  onChange={(e) => handleChange('autoClose', e.target.checked)}
                />
                Auto-close open contours
              </label>
            </div>
          </div>

          <div className="settings-presets">
            <h4>Presets</h4>
            <div className="preset-buttons">
              <button
                onClick={() => onChange({
                  stripHeight: 6000,
                  problemName: 'dxf_conversion',
                  arcSegments: 16,
                  allowRotations: true,
                  tolerance: 0.1,
                  autoClose: true
                })}
              >
                Standard
              </button>

              <button
                onClick={() => onChange({
                  stripHeight: 2500,
                  problemName: 'high_precision',
                  arcSegments: 32,
                  allowRotations: true,
                  tolerance: 0.05,
                  autoClose: true
                })}
              >
                High Precision
              </button>

              <button
                onClick={() => onChange({
                  stripHeight: 8000,
                  problemName: 'large_strip',
                  arcSegments: 8,
                  allowRotations: false,
                  tolerance: 0.2,
                  autoClose: true
                })}
              >
                Large Strip
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;

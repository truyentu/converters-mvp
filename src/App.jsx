/**
 * Main Application Component
 *
 * MVP DXF to JSON Converter
 */

import React, { useState } from 'react';
import FileUploader from './components/FileUploader';
import Settings from './components/Settings';
import ResultTabs from './components/ResultTabs';
import ConversionStatus from './components/ConversionStatus';
import InstallPrompt from './components/InstallPrompt';
import UpdateNotification from './components/UpdateNotification';
import { convertDxfToJson } from './core/converter';
import { downloadJson, copyToClipboard, generateOutputFilename, saveSettings, loadSettings } from './utils/fileHelpers';
import './App.css';

function App() {
  const [files, setFiles] = useState([]);
  const [settings, setSettings] = useState(() => {
    const saved = loadSettings();
    return saved || {
      stripHeight: 6000,
      problemName: 'dxf_conversion',
      arcSegments: 16,
      allowRotations: true,
      tolerance: 0.1,
      autoClose: true
    };
  });
  const [result, setResult] = useState(null);
  const [converting, setConverting] = useState(false);
  const [notification, setNotification] = useState(null);

  // Handle file selection
  const handleFilesSelected = (selectedFiles) => {
    // Convert File objects to objects with quantity metadata
    const filesWithQuantity = selectedFiles.map(file => ({
      file,
      quantity: 1  // Default quantity
    }));
    setFiles(filesWithQuantity);
    setResult(null); // Clear previous result
  };

  // Handle file removal
  const handleRemoveFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
    setResult(null);
  };

  // Handle quantity change for a file
  const handleQuantityChange = (index, newQuantity) => {
    const updated = [...files];
    updated[index].quantity = Math.max(1, parseInt(newQuantity) || 1);
    setFiles(updated);
    setResult(null);
  };

  // Handle settings change
  const handleSettingsChange = (newSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  // Handle conversion
  const handleConvert = async () => {
    if (files.length === 0) {
      showNotification('Please select DXF files first', 'error');
      return;
    }

    setConverting(true);
    setResult(null);

    try {
      const conversionResult = await convertDxfToJson(files, settings);
      setResult(conversionResult);

      if (conversionResult.success) {
        showNotification(`Successfully converted ${conversionResult.stats.successfulFiles} files!`, 'success');
      } else {
        showNotification('Conversion failed. Check errors below.', 'error');
      }
    } catch (error) {
      console.error('Conversion error:', error);
      showNotification(`Conversion error: ${error.message}`, 'error');
      setResult({
        success: false,
        errors: [{ file: 'unknown', stage: 'conversion', message: error.message }],
        warnings: []
      });
    } finally {
      setConverting(false);
    }
  };

  // Handle download
  const handleDownload = () => {
    if (!result || !result.json) return;

    const filename = generateOutputFilename(files);
    downloadJson(result.json, filename);
    showNotification('JSON file downloaded!', 'success');
  };

  // Handle copy to clipboard
  const handleCopy = async () => {
    if (!result || !result.json) return;

    const copyResult = await copyToClipboard(result.json);

    if (copyResult.success) {
      showNotification(copyResult.message, 'success');
    } else {
      showNotification(copyResult.message, 'error');
    }
  };

  // Show notification
  const showNotification = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  return (
    <div className="app">
      <InstallPrompt />
      <UpdateNotification />

      <header className="app-header">
        <h1>DXF to JSON Converter</h1>
        <p className="subtitle">Convert DXF files to sparroWASM nesting format</p>
      </header>

      {notification && (
        <div className={`notification notification-${notification.type}`}>
          {notification.message}
        </div>
      )}

      <div className="app-content">
        <div className="left-panel">
          <FileUploader
            files={files}
            onFilesSelected={handleFilesSelected}
            onRemoveFile={handleRemoveFile}
            onQuantityChange={handleQuantityChange}
          />

          <Settings
            settings={settings}
            onChange={handleSettingsChange}
          />

          <button
            className="convert-button"
            onClick={handleConvert}
            disabled={files.length === 0 || converting}
          >
            {converting ? 'Converting...' : 'Convert to JSON'}
          </button>

          {result && (
            <ConversionStatus
              result={result}
              filesCount={files.length}
            />
          )}
        </div>

        <div className="right-panel">
          {result && result.success && result.json && (
            <ResultTabs
              json={result.json}
              onDownload={handleDownload}
              onCopy={handleCopy}
            />
          )}

          {!result && (
            <div className="placeholder">
              <div className="placeholder-content">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="12" y1="18" x2="12" y2="12" />
                  <line x1="9" y1="15" x2="15" y2="15" />
                </svg>
                <p>Upload DXF files and convert to see the JSON output</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <footer className="app-footer">
        <p>
          MVP DXF to JSON Converter v1.0 |
          <a href="https://jeroengar.github.io/sparroWASM/" target="_blank" rel="noopener noreferrer">
            {' '}Test with sparroWASM
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;

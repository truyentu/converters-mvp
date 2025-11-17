/**
 * Result Tabs Component
 *
 * Tabbed interface for JSON Preview and Nesting
 */

import React, { useState } from 'react';
import JsonPreview from './JsonPreview';
import NestingView from './NestingView';
import './ResultTabs.css';

function ResultTabs({ json, onDownload, onCopy }) {
  const [activeTab, setActiveTab] = useState('json');

  return (
    <div className="result-tabs">
      <div className="tabs-header">
        <button
          className={`tab-button ${activeTab === 'json' ? 'active' : ''}`}
          onClick={() => setActiveTab('json')}
        >
          📄 JSON Output
        </button>
        <button
          className={`tab-button ${activeTab === 'nesting' ? 'active' : ''}`}
          onClick={() => setActiveTab('nesting')}
        >
          📦 Nesting Preview
        </button>
      </div>

      <div className="tabs-content">
        {activeTab === 'json' && (
          <JsonPreview
            json={json}
            onDownload={onDownload}
            onCopy={onCopy}
          />
        )}

        {activeTab === 'nesting' && (
          <NestingView json={json} />
        )}
      </div>
    </div>
  );
}

export default ResultTabs;

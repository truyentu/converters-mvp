/**
 * File Uploader Component
 *
 * Drag & drop and click-to-browse file upload
 * Supports multiple DXF files
 */

import React, { useRef, useState } from 'react';
import { readFiles, formatBytes } from '../utils/fileHelpers';
import './FileUploader.css';

function FileUploader({ files, onFilesSelected, onRemoveFile, onQuantityChange }) {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  // Handle drag events
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  // Handle drop
  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    setError(null);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await processFiles(e.dataTransfer.files);
    }
  };

  // Handle file input change
  const handleFileInput = async (e) => {
    setError(null);

    if (e.target.files && e.target.files.length > 0) {
      await processFiles(e.target.files);
    }
  };

  // Process selected files
  const processFiles = async (fileList) => {
    try {
      const readFilesResult = await readFiles(fileList);
      onFilesSelected(readFilesResult);
    } catch (err) {
      setError(err.message);
      console.error('File reading error:', err);
    }
  };

  // Handle click to browse
  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="file-uploader">
      <div
        className={`upload-zone ${dragActive ? 'drag-active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".dxf"
          multiple
          onChange={handleFileInput}
          style={{ display: 'none' }}
        />

        <div className="upload-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
        </div>

        <p className="upload-text">
          {files.length === 0 ? (
            <>
              <strong>Click to browse</strong> or drag & drop DXF files here
            </>
          ) : (
            <>
              <strong>Add more files</strong> or drag & drop
            </>
          )}
        </p>

        <p className="upload-hint">Supports multiple DXF files</p>
      </div>

      {error && (
        <div className="upload-error">
          <span>⚠️ {error}</span>
        </div>
      )}

      {files.length > 0 && (
        <div className="file-list">
          <div className="file-list-header">
            <h3>Selected Files ({files.length})</h3>
            <button
              className="clear-all-btn"
              onClick={(e) => {
                e.stopPropagation();
                onFilesSelected([]);
              }}
            >
              Clear All
            </button>
          </div>

          <ul>
            {files.map((fileObj, index) => {
              // Handle both old format (File objects) and new format (objects with file and quantity)
              const file = fileObj.file || fileObj;
              const quantity = fileObj.quantity || 1;

              return (
                <li key={index} className="file-item">
                  <div className="file-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                  </div>

                  <div className="file-info">
                    <span className="file-name">{file.name}</span>
                    <span className="file-size">{formatBytes(file.size)}</span>
                  </div>

                  <div className="quantity-control">
                    <label htmlFor={`quantity-${index}`}>Qty:</label>
                    <input
                      id={`quantity-${index}`}
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => {
                        e.stopPropagation();
                        if (onQuantityChange) {
                          onQuantityChange(index, e.target.value);
                        }
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className="quantity-input"
                    />
                  </div>

                  <button
                    className="remove-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFile(index);
                    }}
                    title="Remove file"
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export default FileUploader;

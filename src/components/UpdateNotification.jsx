import React, { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import './UpdateNotification.css';

function UpdateNotification() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log('SW Registered:', r);
    },
    onRegisterError(error) {
      console.log('SW registration error', error);
    },
  });

  const close = () => {
    setOfflineReady(false);
    setNeedRefresh(false);
  };

  const handleUpdate = () => {
    updateServiceWorker(true);
  };

  if (!offlineReady && !needRefresh) {
    return null;
  }

  return (
    <div className="update-notification">
      <div className="update-notification-content">
        {offlineReady && (
          <>
            <div className="update-icon success">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div className="update-text">
              <h4>App ready to work offline</h4>
              <p>You can now use this app without an internet connection!</p>
            </div>
            <button onClick={close} className="close-button">
              Got it
            </button>
          </>
        )}

        {needRefresh && (
          <>
            <div className="update-icon warning">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M1 4v6h6" />
                <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
              </svg>
            </div>
            <div className="update-text">
              <h4>New version available!</h4>
              <p>Click reload to update to the latest version.</p>
            </div>
            <div className="update-actions">
              <button onClick={handleUpdate} className="reload-button">
                Reload
              </button>
              <button onClick={close} className="later-button">
                Later
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default UpdateNotification;

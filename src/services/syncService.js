// ==========================================================================
// Client Sync Manager Service
// Synchronizes local SQLite data with Python Flask Cloud Backend REST APIs
// Operates bi-directionally, prevents duplicate uploads, and retries safely
// ==========================================================================

import { sqliteService } from './sqliteService';

class SyncService {
  constructor() {
    this.serverUrl = localStorage.getItem('vidyasetu_flask_url') || 'http://localhost:5000';
    this.isSyncing = false;
    this.lastSyncTime = localStorage.getItem('vidyasetu_last_sync') || null;
    this.syncLog = [];
    this.listeners = new Set();
  }

  setServerUrl(url) {
    if (!url) return;
    let cleanUrl = url.trim().replace(/\/+$/, '');
    this.serverUrl = cleanUrl;
    localStorage.setItem('vidyasetu_flask_url', cleanUrl);
    this.notifyListeners();
  }

  getServerUrl() {
    return this.serverUrl;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notifyListeners() {
    this.listeners.forEach(fn => fn(this.getSyncStatus()));
  }

  getSyncStatus() {
    return {
      isSyncing: this.isSyncing,
      lastSyncTime: this.lastSyncTime,
      serverUrl: this.serverUrl,
      syncLog: this.syncLog
    };
  }

  logEvent(type, message) {
    const entry = {
      id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      type, // 'info' | 'success' | 'warning' | 'error'
      message,
      timestamp: new Date().toLocaleTimeString()
    };
    this.syncLog = [entry, ...this.syncLog.slice(0, 19)];
    this.notifyListeners();
  }

  // --- Main Bi-Directional Synchronization Engine ---
  async syncNow(isOnline = true) {
    if (this.isSyncing) return { success: false, message: 'Synchronization already in progress' };

    if (!isOnline) {
      this.logEvent('warning', 'Device is offline. Sync postponed until internet reconnects.');
      return { success: false, message: 'Device is offline' };
    }

    this.isSyncing = true;
    this.notifyListeners();
    this.logEvent('info', `Connecting to Flask server (${this.serverUrl})...`);

    try {
      // 1. Fetch unsynced local SQLite records
      const pendingRecords = await sqliteService.getAllPendingSyncRecords();
      let uploadedCount = 0;

      // 2. Batch Upload Phase (if pending records exist)
      if (pendingRecords && pendingRecords.length > 0) {
        this.logEvent('info', `Uploading ${pendingRecords.length} pending records to Flask cloud...`);

        const uploadRes = await fetch(`${this.serverUrl}/api/sync/upload`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ records: pendingRecords })
        });

        if (!uploadRes.ok) {
          throw new Error(`Server returned status HTTP ${uploadRes.status}`);
        }

        const uploadData = await uploadRes.json();
        if (uploadData.success) {
          uploadedCount = uploadData.synced_count || 0;
          // Mark uploaded records as 'synced' in local SQLite database
          await sqliteService.markRecordsSynced(uploadData.synced_ids || []);
          this.logEvent('success', `Uploaded ${uploadedCount} records! Marked as synced in local SQLite.`);
        } else {
          throw new Error(uploadData.message || 'Cloud upload failed');
        }
      } else {
        this.logEvent('info', 'No pending local records to upload.');
      }

      // 3. Download Phase (Fetch updated cloud records)
      this.logEvent('info', 'Downloading updated cloud data...');
      const downloadRes = await fetch(`${this.serverUrl}/api/sync/download?student_id=student_1`);

      if (downloadRes.ok) {
        const cloudData = await downloadRes.json();
        if (cloudData.success) {
          await sqliteService.applyCloudUpdates(cloudData);
          this.logEvent('success', 'Applied cloud updates into local SQLite database!');
        }
      }

      // Update sync timestamp
      const nowStr = new Date().toISOString();
      this.lastSyncTime = nowStr;
      localStorage.setItem('vidyasetu_last_sync', nowStr);
      this.isSyncing = false;
      this.logEvent('success', 'Synchronization completed successfully! 🟢');
      this.notifyListeners();

      return {
        success: true,
        uploadedCount,
        timestamp: nowStr,
        message: 'Sync completed cleanly'
      };

    } catch (err) {
      this.isSyncing = false;
      this.logEvent('error', `Sync failed: ${err.message}. Retrying when online.`);
      this.notifyListeners();
      return { success: false, message: err.message };
    }
  }

  // Auto Sync trigger on network transition to 'online'
  async autoSync(isOnline) {
    if (isOnline && !this.isSyncing) {
      console.log('Network online detected. Triggering auto-sync...');
      return await this.syncNow(true);
    }
  }

  async testConnection(customUrl = null) {
    const urlToTest = customUrl || this.serverUrl;
    try {
      const res = await fetch(`${urlToTest}/api/health`, { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        return { success: true, data };
      }
      return { success: false, message: `HTTP ${res.status}` };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }
}

export const syncService = new SyncService();

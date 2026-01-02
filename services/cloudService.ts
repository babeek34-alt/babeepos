
import { CloudBackupData } from "../types";

// The Google Apps Script Web App URL provided by the user
const GOOGLE_SHEET_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbzX9nY49PEdLhdgoBMR2o-D9NeUViJcw773n2Yc3QiuUDOW5X3GszxP9BMbeEUuLMVR/exec';
const LOCAL_BACKUP_KEY = 'arul_pos_cloud_backup';

export class CloudService {
  /**
   * Performs an asynchronous background sync to Google Sheets
   */
  static async backup(data: CloudBackupData): Promise<boolean> {
    // Always save to local storage first for offline persistence
    localStorage.setItem(LOCAL_BACKUP_KEY, JSON.stringify(data));

    console.log("☁️ Always Sync: Sending update to Google Sheets...");

    try {
      // Execute a real POST request to the Google Sheet App Script
      // We use 'no-cors' mode as Apps Script doesn't support standard CORS headers on simple redirects
      const response = await fetch(GOOGLE_SHEET_WEBAPP_URL, {
        method: 'POST',
        mode: 'no-cors', 
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      });

      console.log("✅ Always Sync: Cloud heartbeat sent successfully");
      return true;
    } catch (e) {
      console.error("❌ Sync Error:", e);
      return false;
    }
  }

  static async restore(): Promise<CloudBackupData | null> {
    console.log("🔄 Pulling data from local fail-safe...");
    const saved = localStorage.getItem(LOCAL_BACKUP_KEY);
    return saved ? JSON.parse(saved) : null;
  }

  static getLastSyncTime(): number | null {
    const saved = localStorage.getItem(LOCAL_BACKUP_KEY);
    if (!saved) return null;
    const data = JSON.parse(saved) as CloudBackupData;
    return data.lastBackup;
  }
}

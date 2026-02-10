import { useState, useEffect } from 'react';
import { AppState } from '../types';

/**
 * Custom hook for managing app state with SQLite persistence
 * Falls back to localStorage if database is unavailable
 */
export function useAppState(initialState: AppState) {
  const [state, setState] = useState<AppState>(initialState);
  const [useDatabase, setUseDatabase] = useState(true);

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        // Try to load from IPC (database)
        const { ipcRenderer } = require('electron');
        const data = await ipcRenderer.invoke('get-app-data');
        if (data) {
          setState(data);
          setUseDatabase(true);
          return;
        }
      } catch (error) {
        console.warn('Database not available, using localStorage:', error);
        setUseDatabase(false);
      }

      // Fallback to localStorage
      const STORAGE_KEY = 'haroon_gold_smith_v2';
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setState(JSON.parse(saved));
      }
    };

    loadData();
  }, []);

  // Save data on state change
  useEffect(() => {
    const saveData = async () => {
      try {
        if (useDatabase) {
          const { ipcRenderer } = require('electron');
          await ipcRenderer.invoke('save-app-data', state);
        } else {
          // Fallback to localStorage
          const STORAGE_KEY = 'haroon_gold_smith_v2';
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        }
      } catch (error) {
        console.error('Error saving data:', error);
        // Always save to localStorage as fallback
        const STORAGE_KEY = 'haroon_gold_smith_v2';
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
    };

    saveData();
  }, [state, useDatabase]);

  return [state, setState, useDatabase] as const;
}

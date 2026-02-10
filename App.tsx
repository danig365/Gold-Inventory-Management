
import React, { useState, useEffect, useMemo } from 'react';
import { Customer, Transaction, AppState, Bank } from './types';
import Dashboard from './components/Dashboard';
import CustomerLedger from './components/CustomerLedger';
import MonthlyReport from './components/MonthlyReport';
import DailyTradeReport from './components/DailyTradeReport';
import CustomerSummaryReport from './components/CustomerSummaryReport';
import BankLedger from './components/BankLedger';
import { Layout } from './components/Layout';

const STORAGE_KEY = 'haroon_gold_smith_v2';
const THEME_KEY = 'haroon_dark_mode';

const App: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem(THEME_KEY) === 'true';
  });

  const [useDatabase, setUseDatabase] = useState(false);
  
  const [currentView, setCurrentView] = useState<{
    type: 'dashboard' | 'ledger' | 'report' | 'summary' | 'banks' | 'daily';
    customerId?: string;
  }>({ type: 'dashboard' });

  const [state, setState] = useState<AppState>(() => {
    // Start with default state
    return {
      customers: [
        { id: '1', name: 'Ali Ahmed', address: 'Quetta', phone: '0300-1234567' }
      ],
      transactions: [],
      banks: [
        { id: 'b1', name: 'Meezan Bank', accountNumber: '010101', initialBalance: 0 }
      ]
    };
  });

  // Load data from database or localStorage on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        // Try to get data from database via IPC
        const { ipcRenderer } = window as any;
        if (ipcRenderer) {
          const data = await ipcRenderer.invoke('get-app-data');
          if (data && data.customers && data.transactions !== undefined) {
            setState(data);
            setUseDatabase(true);
            console.log('Loaded data from database');
            return;
          }
        }
      } catch (error) {
        console.warn('Database not available, falling back to localStorage:', error);
      }

      // Fallback to localStorage
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          setState(JSON.parse(saved));
          setUseDatabase(false);
          console.log('Loaded data from localStorage');
        }
      } catch (error) {
        console.error('Error loading from localStorage:', error);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, String(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Save data to database or localStorage on state change
  useEffect(() => {
    const saveData = async () => {
      try {
        // Try to save to database
        const { ipcRenderer } = window as any;
        if (ipcRenderer && useDatabase) {
          const result = await ipcRenderer.invoke('save-app-data', state);
          if (result && result.success) {
            return;
          }
        }
      } catch (error) {
        console.warn('Database save failed, using localStorage:', error);
      }

      // Fallback to localStorage
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (error) {
        console.error('Error saving data:', error);
      }
    };

    saveData();
  }, [state, useDatabase]);

  const addCustomer = (customer: Customer) => {
    setState(prev => ({ ...prev, customers: [...prev.customers, customer] }));
  };

  const updateCustomer = (updatedCustomer: Customer) => {
    setState(prev => ({
      ...prev,
      customers: prev.customers.map(c => c.id === updatedCustomer.id ? updatedCustomer : c)
    }));
  };

  const deleteCustomer = (id: string) => {
    setState(prev => ({
      ...prev,
      customers: prev.customers.filter(c => c.id !== id),
      transactions: prev.transactions.filter(t => t.customerId !== id)
    }));
    if (currentView.customerId === id) {
      setCurrentView({ type: 'dashboard' });
    }
  };

  const addBank = (bank: Bank) => {
    setState(prev => ({ ...prev, banks: [...prev.banks, bank] }));
  };

  const updateBank = (updatedBank: Bank) => {
    setState(prev => ({ 
      ...prev, 
      banks: prev.banks.map(b => b.id === updatedBank.id ? updatedBank : b) 
    }));
  };

  const deleteBank = (id: string) => {
    setState(prev => ({
      ...prev,
      banks: prev.banks.filter(b => b.id !== id),
      transactions: prev.transactions.filter(t => t.bankId !== id)
    }));
  };

  const addTransaction = (transaction: Transaction) => {
    setState(prev => ({ ...prev, transactions: [...prev.transactions, transaction] }));
  };

  const updateTransaction = (updatedTransaction: Transaction) => {
    setState(prev => ({
      ...prev,
      transactions: prev.transactions.map(t => t.id === updatedTransaction.id ? updatedTransaction : t)
    }));
  };

  const deleteTransaction = (id: string) => {
    setState(prev => ({
      ...prev,
      transactions: prev.transactions.filter(t => t.id !== id)
    }));
  };

  // Backup database to a file
  const handleBackup = async () => {
    try {
      const { ipcRenderer } = window as any;
      if (ipcRenderer) {
        // Create default backup filename with timestamp
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const defaultFilename = `haroon-backup-${timestamp}.json`;
        
        // Show save dialog
        const result = await ipcRenderer.invoke('show-save-dialog', {
          title: 'Save Backup',
          defaultPath: defaultFilename,
          filters: [{ name: 'JSON Files', extensions: ['json'] }]
        });
        
        if (result && result.filePath) {
          const backupResult = await ipcRenderer.invoke('backup-database', result.filePath);
          if (backupResult.success) {
            alert('Backup created successfully!');
          } else {
            alert('Backup failed: ' + backupResult.error);
          }
        }
      } else {
        // Fallback: download as file
        const data = JSON.stringify(state, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `haroon-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        alert('Backup downloaded!');
      }
    } catch (error) {
      console.error('Backup error:', error);
      alert('Backup failed: ' + (error as Error).message);
    }
  };

  // Restore database from a file
  const handleRestore = async () => {
    try {
      const { ipcRenderer } = window as any;
      if (ipcRenderer) {
        // Show open dialog
        const result = await ipcRenderer.invoke('show-open-dialog', {
          title: 'Select Backup File',
          filters: [{ name: 'JSON Files', extensions: ['json'] }],
          properties: ['openFile']
        });
        
        if (result && result.filePaths && result.filePaths.length > 0) {
          if (confirm('This will replace all current data with the backup. Are you sure?')) {
            const restoreResult = await ipcRenderer.invoke('restore-database', result.filePaths[0]);
            if (restoreResult.success) {
              // Reload data from database
              const data = await ipcRenderer.invoke('get-app-data');
              if (data) {
                setState(data);
              }
              alert('Restore completed successfully!');
            } else {
              alert('Restore failed: ' + restoreResult.error);
            }
          }
        }
      } else {
        // Fallback: file input
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = async (e) => {
          const file = (e.target as HTMLInputElement).files?.[0];
          if (file && confirm('This will replace all current data. Are you sure?')) {
            const text = await file.text();
            const data = JSON.parse(text);
            if (data.customers && data.transactions !== undefined) {
              setState(data);
              alert('Restore completed!');
            } else {
              alert('Invalid backup file format');
            }
          }
        };
        input.click();
      }
    } catch (error) {
      console.error('Restore error:', error);
      alert('Restore failed: ' + (error as Error).message);
    }
  };

  const currentCustomer = useMemo(() => {
    return state.customers.find(c => c.id === currentView.customerId);
  }, [state.customers, currentView.customerId]);

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <Layout 
        onLogoClick={() => setCurrentView({ type: 'dashboard' })}
        onViewReport={() => setCurrentView({ type: 'report' })}
        onViewSummary={() => setCurrentView({ type: 'summary' })}
        onViewDashboard={() => setCurrentView({ type: 'dashboard' })}
        onViewBanks={() => setCurrentView({ type: 'banks' })}
        onViewDaily={() => setCurrentView({ type: 'daily' })}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        isDarkMode={isDarkMode}
        onBackup={handleBackup}
        onRestore={handleRestore}
        useDatabase={useDatabase}
        activeView={currentView.type === 'ledger' ? 'dashboard' : currentView.type}
        title={
          currentView.type === 'ledger' ? `Ledger: ${currentCustomer?.name}` : 
          currentView.type === 'report' ? '30-Day Activity Report' : 
          currentView.type === 'summary' ? 'Customer Summary Report' :
          currentView.type === 'banks' ? 'Bank Statement Manager' :
          currentView.type === 'daily' ? 'Daily Buy/Sell Sheet' :
          'Haroon Gold Smith'
        }
      >
        {currentView.type === 'dashboard' ? (
          <Dashboard 
            customers={state.customers} 
            transactions={state.transactions}
            onSelectCustomer={(id) => setCurrentView({ type: 'ledger', customerId: id })}
            onAddCustomer={addCustomer}
            onUpdateCustomer={updateCustomer}
            onDeleteCustomer={deleteCustomer}
          />
        ) : currentView.type === 'report' ? (
          <MonthlyReport 
            transactions={state.transactions}
            customers={state.customers}
          />
        ) : currentView.type === 'daily' ? (
          <DailyTradeReport 
            transactions={state.transactions}
            customers={state.customers}
          />
        ) : currentView.type === 'summary' ? (
          <CustomerSummaryReport
            customers={state.customers}
            transactions={state.transactions}
          />
        ) : currentView.type === 'banks' ? (
          <BankLedger 
            banks={state.banks}
            transactions={state.transactions}
            customers={state.customers}
            onAddBank={addBank}
            onUpdateBank={updateBank}
            onDeleteBank={deleteBank}
            onAddTransaction={addTransaction}
          />
        ) : (
          currentCustomer && (
            <CustomerLedger 
              customer={currentCustomer}
              transactions={state.transactions.filter(t => t.customerId === currentCustomer.id)}
              allTransactions={state.transactions}
              banks={state.banks}
              onBack={() => setCurrentView({ type: 'dashboard' })}
              onAddTransaction={addTransaction}
              onUpdateTransaction={updateTransaction}
              onDeleteTransaction={deleteTransaction}
            />
          )
        )}
      </Layout>
    </div>
  );
};

export default App;

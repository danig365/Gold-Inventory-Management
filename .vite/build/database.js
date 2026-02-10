const Database = require('better-sqlite3');
const path = require('path');
const { app } = require('electron');

let db = null;

/**
 * Initialize the database
 * Creates tables if they don't exist
 */
function initializeDatabase() {
  if (db) return db;

  // Get the path where the database should be stored
  const dbPath = path.join(app.getPath('userData'), 'haroon-ledger.db');

  // Open or create database
  db = new Database(dbPath);

  // Enable foreign keys
  db.pragma('foreign_keys = ON');

  // Create tables if they don't exist
  db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      address TEXT,
      phone TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS banks (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      accountNumber TEXT NOT NULL,
      initialBalance REAL DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      customerId TEXT,
      bankId TEXT,
      date TEXT NOT NULL,
      type TEXT NOT NULL,
      goldWeight REAL,
      silverWeight REAL,
      rate REAL,
      totalAmount REAL,
      cashIn REAL,
      cashOut REAL,
      goldIn REAL,
      goldOut REAL,
      silverIn REAL,
      silverOut REAL,
      remarks TEXT,
      impureWeight REAL,
      point REAL,
      karat REAL,
      paymentMethod TEXT,
      transferType TEXT,
      referenceNo TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customerId) REFERENCES customers(id),
      FOREIGN KEY (bankId) REFERENCES banks(id)
    );

    CREATE INDEX IF NOT EXISTS idx_transactions_customerId ON transactions(customerId);
    CREATE INDEX IF NOT EXISTS idx_transactions_bankId ON transactions(bankId);
    CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
  `);

  console.log(`Database initialized at: ${dbPath}`);
  return db;
}

/**
 * Get database instance
 */
function getDatabase() {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return db;
}

/**
 * Close database connection
 */
function closeDatabase() {
  if (db) {
    db.close();
    db = null;
    console.log('Database closed');
  }
}

/**
 * Get all data from database (for loading state)
 */
function getAllData() {
  const db = getDatabase();

  const customers = db.prepare('SELECT * FROM customers').all();
  const banks = db.prepare('SELECT * FROM banks').all();
  const transactions = db.prepare('SELECT * FROM transactions').all();

  return {
    customers,
    banks,
    transactions
  };
}

/**
 * Save all data to database
 */
function saveAllData(state) {
  const db = getDatabase();

  try {
    db.transaction(() => {
      // Clear and reload customers
      db.prepare('DELETE FROM customers').run();
      const insertCustomer = db.prepare(`
        INSERT INTO customers (id, name, address, phone)
        VALUES (?, ?, ?, ?)
      `);
      state.customers.forEach(c => {
        insertCustomer.run(c.id, c.name, c.address || null, c.phone || null);
      });

      // Clear and reload banks
      db.prepare('DELETE FROM banks').run();
      const insertBank = db.prepare(`
        INSERT INTO banks (id, name, accountNumber, initialBalance)
        VALUES (?, ?, ?, ?)
      `);
      state.banks.forEach(b => {
        insertBank.run(b.id, b.name, b.accountNumber, b.initialBalance);
      });

      // Clear and reload transactions
      db.prepare('DELETE FROM transactions').run();
      const insertTransaction = db.prepare(`
        INSERT INTO transactions (
          id, customerId, bankId, date, type, goldWeight, silverWeight, rate,
          totalAmount, cashIn, cashOut, goldIn, goldOut, silverIn, silverOut,
          remarks, impureWeight, point, karat, paymentMethod, transferType, referenceNo
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      state.transactions.forEach(t => {
        insertTransaction.run(
          t.id,
          t.customerId || null,
          t.bankId || null,
          t.date,
          t.type,
          t.goldWeight || null,
          t.silverWeight || null,
          t.rate || null,
          t.totalAmount || null,
          t.cashIn || null,
          t.cashOut || null,
          t.goldIn || null,
          t.goldOut || null,
          t.silverIn || null,
          t.silverOut || null,
          t.remarks,
          t.impureWeight || null,
          t.point || null,
          t.karat || null,
          t.paymentMethod || null,
          t.transferType || null,
          t.referenceNo || null
        );
      });
    })();

    console.log('Data saved to database successfully');
  } catch (error) {
    console.error('Error saving data to database:', error);
    throw error;
  }
}

/**
 * Backup database to a file
 */
function backupDatabase(backupPath) {
  try {
    const data = getAllData();
    const backup = JSON.stringify(data, null, 2);
    const fs = require('fs');
    fs.writeFileSync(backupPath, backup, 'utf-8');
    console.log(`Backup saved to: ${backupPath}`);
  } catch (error) {
    console.error('Error creating backup:', error);
    throw error;
  }
}

/**
 * Restore database from backup file
 */
function restoreDatabase(backupPath) {
  try {
    const fs = require('fs');
    const backup = fs.readFileSync(backupPath, 'utf-8');
    const data = JSON.parse(backup);
    saveAllData(data);
    console.log(`Database restored from: ${backupPath}`);
  } catch (error) {
    console.error('Error restoring database:', error);
    throw error;
  }
}

module.exports = {
  initializeDatabase,
  getDatabase,
  closeDatabase,
  getAllData,
  saveAllData,
  backupDatabase,
  restoreDatabase
};

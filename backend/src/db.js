const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
require('dotenv').config();
const file = process.env.DB_FILE || './SimpleShop.db';
const dbPath = path.resolve(__dirname, '..', 'SimpleShop.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new Database(dbPath);
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');
db.exec(`
CREATE TABLE IF NOT EXISTS Categories (Id INTEGER PRIMARY KEY AUTOINCREMENT, Name TEXT NOT NULL, Description TEXT);
CREATE TABLE IF NOT EXISTS Users (Id INTEGER PRIMARY KEY AUTOINCREMENT, FullName TEXT NOT NULL, Email TEXT NOT NULL UNIQUE, PasswordHash TEXT NOT NULL, Role TEXT NOT NULL DEFAULT 'Customer', CreatedAt TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS Products (Id INTEGER PRIMARY KEY AUTOINCREMENT, Name TEXT NOT NULL, Description TEXT NOT NULL DEFAULT '', Price NUMERIC NOT NULL, Stock INTEGER NOT NULL DEFAULT 0, ImageUrl TEXT NOT NULL DEFAULT '/images/products/default.svg', IsFeatured INTEGER NOT NULL DEFAULT 0, CreatedAt TEXT NOT NULL, CategoryId INTEGER NOT NULL REFERENCES Categories(Id));
CREATE TABLE IF NOT EXISTS Orders (Id INTEGER PRIMARY KEY AUTOINCREMENT, OrderNumber TEXT NOT NULL, UserId INTEGER NULL REFERENCES Users(Id), CustomerName TEXT NOT NULL, CustomerEmail TEXT NOT NULL, Phone TEXT NOT NULL, ShippingAddress TEXT NOT NULL, City TEXT NOT NULL, TotalAmount NUMERIC NOT NULL, Status TEXT NOT NULL DEFAULT 'Pending', CreatedAt TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS OrderItems (Id INTEGER PRIMARY KEY AUTOINCREMENT, OrderId INTEGER NOT NULL REFERENCES Orders(Id) ON DELETE CASCADE, ProductId INTEGER NOT NULL REFERENCES Products(Id), ProductName TEXT NOT NULL, UnitPrice NUMERIC NOT NULL, Quantity INTEGER NOT NULL);
`);
module.exports = db;

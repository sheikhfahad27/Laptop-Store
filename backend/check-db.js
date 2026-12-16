const db = require('./src/db');

const tables = [
    'Categories',
    'Users',
    'Products',
    'Orders',
    'OrderItems'
];

for (const table of tables) {
    const result = db.prepare(
        `SELECT COUNT(*) AS total FROM "${table}"`
    ).get();

    console.log(`${table}: ${result.total}`);
}

db.close();
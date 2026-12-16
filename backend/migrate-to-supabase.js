require('dotenv').config();

const path = require('path');
const Database = require('better-sqlite3');
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey || supabaseKey === 'YOUR_SECRET_KEY_HERE') {
  throw new Error('Supabase URL or complete secret key is missing in .env');
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
});

const db = new Database(
  path.join(__dirname, 'SimpleShop.db'),
  { readonly: true }
);

// Old product CategoryId -> actual category IDs
const categoryMap = {
  1: 5, // Business Laptops
  2: 6, // Gaming Laptops
  3: 7, // Student Laptops
  4: 8  // Apple MacBooks
};

async function insertRows(table, rows) {
  if (rows.length === 0) return;

  const { error } = await supabase
    .from(table)
    .upsert(rows, { onConflict: 'Id' });

  if (error) {
    throw new Error(`${table}: ${error.message}`);
  }

  console.log(`${table}: ${rows.length} records transferred.`);
}

async function getCount(table) {
  const { count, error } = await supabase
    .from(table)
    .select('Id', { count: 'exact', head: true });

  if (error) throw error;
  return count;
}

async function migrate() {
  try {
    console.log('Checking Supabase tables...');

    const tables = [
      'Categories',
      'Products',
      'Users',
      'Orders',
      'OrderItems'
    ];

    for (const table of tables) {
      const count = await getCount(table);

      if (count !== 0) {
        throw new Error(
          `${table} already contains ${count} records. Migration stopped.`
        );
      }
    }

    const categories = db.prepare(
      'SELECT * FROM Categories ORDER BY Id'
    ).all();

    const users = db.prepare(
      'SELECT * FROM Users ORDER BY Id'
    ).all();

    const products = db.prepare(
      'SELECT * FROM Products ORDER BY Id'
    ).all();

    for (const product of products) {
      const newCategoryId = categoryMap[product.CategoryId];

      if (!newCategoryId) {
        throw new Error(
          `No category mapping for product ID ${product.Id}`
        );
      }

      product.CategoryId = newCategoryId;
    }

    console.log('Starting data transfer...');

    await insertRows('Categories', categories);
    await insertRows('Users', users);
    await insertRows('Products', products);

    console.log('\nVerifying transferred records...');

    for (const table of tables) {
      console.log(`${table}: ${await getCount(table)}`);
    }

    console.log('\nMigration completed successfully!');
} catch (error) {
  console.error('\nMigration failed:', error);
  console.error('Error details:', JSON.stringify(error, null, 2));
} finally {
    db.close();
  }
}

migrate();

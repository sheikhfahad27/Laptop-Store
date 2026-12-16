require('dotenv').config();

const supabase = require('./src/supabase');

async function test() {
  const { data, error } = await supabase
    .from('Products')
    .select('Id, Name')
    .limit(5);

  if (error) {
    console.error('Supabase Error:', error.message);
    return;
  }

  console.table(data);
}

test();
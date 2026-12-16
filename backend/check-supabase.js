require('dotenv').config();

async function check() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  const endpoint = `${url}/rest/v1/Categories?select=Id&limit=1`;

  try {
    const response = await fetch(endpoint, {
      headers: {
        apikey: key
      }
    });

    console.log('HTTP Status:', response.status);
    console.log('Response:', await response.text());
    console.log(
      'Request ID:',
      response.headers.get('sb-request-id')
    );
  } catch (error) {
    console.log('Connection error:', error.message);
  }
}

check();

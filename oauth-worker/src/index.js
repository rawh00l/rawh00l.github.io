const ALLOWED_ORIGINS = new Set([
  'https://rawh00l.github.io',
  'http://localhost:5173',
]);

function corsHeaders(origin) {
  const allowed = ALLOWED_ORIGINS.has(origin) ? origin : 'https://rawh00l.github.io';
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const headers = corsHeaders(origin);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }

    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
    }

    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return new Response(JSON.stringify({ error: 'Origin not allowed' }), { status: 403, headers });
    }

    try {
      const { code, redirect_uri } = await request.json();
      if (!code) {
        return new Response(JSON.stringify({ error: 'Missing OAuth code' }), { status: 400, headers });
      }

      const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          client_id: env.GITHUB_CLIENT_ID,
          client_secret: env.GITHUB_CLIENT_SECRET,
          code,
          redirect_uri,
        }),
      });

      const data = await tokenRes.json();
      if (!tokenRes.ok || data.error || !data.access_token) {
        return new Response(
          JSON.stringify({ error: data.error_description || data.error || 'Token exchange failed' }),
          { status: 400, headers }
        );
      }

      return new Response(JSON.stringify({ access_token: data.access_token }), { status: 200, headers });
    } catch (err) {
      console.error(JSON.stringify({ level: 'error', message: err instanceof Error ? err.message : 'Exchange error' }));
      return new Response(JSON.stringify({ error: 'Internal OAuth exchange error' }), { status: 500, headers });
    }
  },
};

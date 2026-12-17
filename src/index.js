export default {
  async fetch(request) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };
    const jsonHeaders = { ...cors, 'Content-Type': 'application/json' };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: cors });
    }
    if (request.method !== 'POST') {
      return new Response(
        JSON.stringify({ success: false, error: 'Method not allowed' }),
        { status: 405, headers: jsonHeaders }
      );
    }

    try {
      const { token } = await request.json();
      if (!token) {
        return new Response(
          JSON.stringify({ success: false, error: 'No token' }),
          { status: 400, headers: jsonHeaders }
        );
      }

      const SECRET_KEY = '0x4AAAAAAGzpEssRwVUBwtccmQP9LcPqb0c';
      const form = new URLSearchParams({
        secret: SECRET_KEY,
        response: token,
        remoteip: request.headers.get('CF-Connecting-IP') || ''
      });

      const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: form
      });

      const data = await res.json();
      console.log('Turnstile verify:', JSON.stringify(data));

      if (!data.success) {
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: 'Captcha failed',
            codes: data['error-codes'] || []
          }),
          { status: 403, headers: jsonHeaders }
        );
      }

      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: jsonHeaders }
      );
    } catch (e) {
      return new Response(
        JSON.stringify({ success: false, error: e.message }),
        { status: 500, headers: jsonHeaders }
      );
    }
  }
};

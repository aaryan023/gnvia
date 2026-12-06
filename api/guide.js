/**
 * gnvia Serverless AI Proxy & Domain Lock Function
 * Compatible with Netlify Functions, Vercel Serverless, and Supabase Edge Functions (Deno).
 * 
 * Protects GEMINI_API_KEY on the backend and enforces domain authorization so
 * third parties copying gnvia.js to unauthorized websites receive a 403 error.
 */

// Permitted domains list (defaults + parsed from ALLOWED_DOMAINS env var)
const DEFAULT_ALLOWED_DOMAINS = [
  'localhost',
  '127.0.0.1',
  'localhost:3000',
  'localhost:5173',
  'localhost:8080',
];

const envAllowed = (typeof process !== 'undefined' && process.env?.ALLOWED_DOMAINS)
  ? process.env.ALLOWED_DOMAINS.split(',').map((d) => d.trim().toLowerCase())
  : [];

const ALLOWED_DOMAINS = new Set([...DEFAULT_ALLOWED_DOMAINS, ...envAllowed]);

/**
 * Validates the caller's origin against allowed domains or Supabase site registration
 */
async function verifyDomainAuthorization(originHeader, refererHeader, siteKey) {
  const source = originHeader || refererHeader || '';
  if (!source) {
    // If no origin/referer is passed, block by default in production
    if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'production') {
      return { authorized: false, reason: 'Missing Origin or Referer header' };
    }
    return { authorized: true, hostname: 'localhost' };
  }

  let hostname = '';
  try {
    const url = new URL(source.startsWith('http') ? source : `http://${source}`);
    hostname = url.hostname.toLowerCase();
    const hostWithPort = url.host.toLowerCase();

    // Check in-memory allowed list
    if (ALLOWED_DOMAINS.has(hostname) || ALLOWED_DOMAINS.has(hostWithPort)) {
      return { authorized: true, hostname };
    }
  } catch (e) {
    return { authorized: false, reason: 'Malformed Origin URL' };
  }

  /* =========================================================================
   * Supabase Domain Verification Placeholder (for SaaS Multi-Tenant setups)
   * =========================================================================
   * import { createClient } from '@supabase/supabase-js';
   * const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
   * 
   * const { data: siteRecord, error } = await supabase
   *   .from('gnvia_registered_sites')
   *   .select('allowed_domains, is_active')
   *   .eq('site_key', siteKey)
   *   .single();
   * 
   * if (siteRecord && siteRecord.is_active) {
   *   const allowed = siteRecord.allowed_domains || [];
   *   if (allowed.includes(hostname)) {
   *     return { authorized: true, hostname };
   *   }
   * }
   * ========================================================================= */

  return { authorized: false, reason: `Domain "${hostname}" is not authorized for gnvia.` };
}

/**
 * Core handler logic supporting standard Request/Response
 */
export async function handleGuideRequest(req) {
  // CORS Preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, X-Gnvia-Key',
      },
    });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // 1. Verify Domain Lock
  const origin = req.headers.get ? req.headers.get('origin') : req.headers['origin'];
  const referer = req.headers.get ? req.headers.get('referer') : req.headers['referer'];
  const siteKey = req.headers.get ? req.headers.get('x-gnvia-key') : req.headers['x-gnvia-key'];

  const auth = await verifyDomainAuthorization(origin, referer, siteKey);
  if (!auth.authorized) {
    return new Response(
      JSON.stringify({
        error: '403 Domain Not Authorized',
        message: auth.reason,
      }),
      {
        status: 403,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': origin || '*',
        },
      }
    );
  }

  // 2. Resolve GEMINI_API_KEY from environment
  let apiKey = '';
  if (typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) {
    apiKey = process.env.GEMINI_API_KEY;
  } else if (typeof Deno !== 'undefined' && Deno.env?.get) {
    apiKey = Deno.env.get('GEMINI_API_KEY');
  }

  let body = {};
  try {
    body = typeof req.json === 'function' ? await req.json() : req.body;
    if (typeof body === 'string') body = JSON.parse(body);
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { prompt, domSnapshot = [], history = [] } = body;
  if (!prompt) {
    return new Response(JSON.stringify({ error: 'Missing prompt parameter' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // 3. Fallback if GEMINI_API_KEY is not set on server
  if (!apiKey) {
    return new Response(
      JSON.stringify({
        reply: "GEMINI_API_KEY not configured on server. Provide it in .env or use data-dev-key for local testing.",
        steps: domSnapshot.slice(0, 2).map((item) => ({
          gnviaId: item.gnviaId,
          instruction: `Action on "${item.text}"`,
          spatialHint: item.region,
        })),
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': origin || '*',
        },
      }
    );
  }

  // 4. Call Google Gemini 2.5 Flash
  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const systemInstruction = `You are gnvia — an intelligent, ultra-minimalist on-page website guide and co-pilot.
Your goal is to answer the user's question and guide them with clickable step-by-step actions using the current page's interactive elements.
Rules:
1. Speak in a friendly, concise, Apple-like tone (1-3 sentences max for reply).
2. ONLY reference gnviaId values that actually exist in the provided DOM elements snapshot.
3. If no specific action is needed or the user is just asking a general question, return an empty steps array.
4. Output strict JSON with:
   {
     "reply": "Friendly response string",
     "steps": [
       { "gnviaId": "gnv-X", "instruction": "Click ...", "spatialHint": "Top-right navbar" }
     ]
   }`;

    const simplifiedDom = domSnapshot.map((el) => ({
      id: el.gnviaId,
      text: el.text,
      tag: el.tag,
      role: el.role,
      region: el.region,
    }));

    const contents = [
      ...history.map((h) => ({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: typeof h.content === 'string' ? h.content : JSON.stringify(h.content) }],
      })),
      {
        role: 'user',
        parts: [
          {
            text: `User Question: "${prompt}"\n\nCurrent Page Visible Interactive Elements JSON:\n${JSON.stringify(
              simplifiedDom
            )}`,
          },
        ],
      },
    ];

    const geminiRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        systemInstruction: { parts: [{ text: systemInstruction }] },
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!geminiRes.ok) {
      const errBody = await geminiRes.text();
      return new Response(JSON.stringify({ error: `Gemini API Error: ${errBody}` }), {
        status: geminiRes.status,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': origin || '*',
        },
      });
    }

    const data = await geminiRes.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawText);

    return new Response(JSON.stringify(parsed), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': origin || '*',
      },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message || 'Internal server error' }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': origin || '*',
      },
    });
  }
}

// Netlify Functions / AWS Lambda compatibility
export const handler = async (event, context) => {
  const req = {
    method: event.httpMethod || 'POST',
    headers: event.headers || {},
    json: async () => JSON.parse(event.body || '{}'),
    body: event.body,
  };
  const res = await handleGuideRequest(req);
  const bodyText = await res.text();
  const resHeaders = {};
  res.headers.forEach((v, k) => { resHeaders[k] = v; });

  return {
    statusCode: res.status,
    headers: resHeaders,
    body: bodyText,
  };
};

// Vercel / Standard Node.js Serverless Handler
export default async function nodeHandler(req, res) {
  if (typeof req.text !== 'function') {
    // Adapt Node req to Fetch-like interface
    const webReq = {
      method: req.method,
      headers: {
        get: (name) => req.headers[name.toLowerCase()],
        ...req.headers,
      },
      json: async () => req.body,
      body: req.body,
    };
    const response = await handleGuideRequest(webReq);
    const data = await response.json();
    response.headers.forEach((val, key) => res.setHeader(key, val));
    return res.status(response.status).json(data);
  }
  return handleGuideRequest(req);
}

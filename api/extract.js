export const config = { runtime: 'edge' };

const SYSTEM_PROMPT = `You are a tourism data extraction agent. From the webpage text provided, extract ALL available demand profile indicators and return ONLY a valid JSON object with NO markdown, NO backticks, NO preamble.

Required JSON structure:
{
  "report_title": "string",
  "report_date": "string",
  "geo_area": "string (e.g. Destination Barcelona / Barcelona city / Barcelona region)",
  "typical_tourist": {
    "gender": "string or null",
    "avg_age": number or null,
    "avg_stay_days": number or null,
    "daily_spend_eur": number or null,
    "overall_rating": number or null,
    "repeat_visitor_pct": number or null
  },
  "travel_purpose": [{"label": "string", "value": number}],
  "travel_group": [{"label": "string", "value": number}],
  "transport_to_dest": [{"label": "string", "value": number}],
  "internal_transport": [{"label": "string", "value": number}],
  "top_activities": ["string"],
  "satisfaction_ratings": [{"label": "string", "value": number}],
  "spend_breakdown": [{"label": "string", "rank": number}],
  "key_insight": "1-2 sentences summarizing the most notable finding"
}

All percentage values must be plain numbers (e.g. 62.8 not "62.8%"). If a field is not found, use null or [].`;

export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'ANTHROPIC_API_KEY not configured' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    });
  }

  const { url } = body;
  if (!url || !url.includes('observatoriturisme.barcelona')) {
    return new Response(JSON.stringify({ error: 'Invalid or missing URL' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    });
  }

  let pageText = '';
  try {
    const pageRes = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; OTB-Agent/1.0)' },
    });
    const html = await pageRes.text();
    pageText = html
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim()
      .substring(0, 4000);
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Failed to fetch OTB page: ' + e.message }), {
      status: 502,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    });
  }

  let extracted;
  try {
    const claudeRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1500,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: pageText }],
      }),
    });

    const claudeData = await claudeRes.json();
    const raw = claudeData.content?.[0]?.text || '';
    const clean = raw.replace(/```json|```/g, '').trim();
    extracted = JSON.parse(clean);
  } catch (e) {
    return new Response(JSON.stringify({ error: 'AI extraction failed: ' + e.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    });
  }

  return new Response(JSON.stringify({ success: true, data: extracted, source_url: url }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 's-maxage=3600',
    },
  });
}

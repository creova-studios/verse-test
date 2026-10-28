const allowed = {
  intent: new Set(['wear', 'collaborate', 'follow']),
  feeling: new Set(['quiet', 'bold', 'tender']),
  movement: new Set(['fold', 'drift', 'hold']),
  material: new Set(['cotton', 'metal', 'paper']),
};

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  },
});

const readPayload = async (request) => {
  const type = request.headers.get('content-type') || '';
  if (type.includes('application/json')) return request.json();
  return Object.fromEntries((await request.formData()).entries());
};

const clean = (value) => String(value || '').trim().toLowerCase();

export async function onRequestPost({ request, env }) {
  if (!env.INTEREST_DB) return json({ error: 'The interest list is not connected yet.' }, 503);

  let payload;
  try {
    payload = await readPayload(request);
  } catch {
    return json({ error: 'The submitted information could not be read.' }, 400);
  }

  if (clean(payload.company)) return json({ ok: true });

  const email = clean(payload.email);
  const consent = clean(payload.consent);
  const intent = clean(payload.intent);
  const feeling = clean(payload.feeling);
  const movement = clean(payload.movement);
  const material = clean(payload.material);

  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 254) {
    return json({ error: 'Enter a valid email address.' }, 400);
  }
  if (!allowed.intent.has(intent)) return json({ error: 'Choose what you are interested in.' }, 400);
  if (consent !== 'yes') return json({ error: 'Consent is required to register interest.' }, 400);
  if (!allowed.feeling.has(feeling) || !allowed.movement.has(movement) || !allowed.material.has(material)) {
    return json({ error: 'One of the creative prompt choices is invalid.' }, 400);
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  try {
    await env.INTEREST_DB.prepare(`
      INSERT INTO interest_signups (id, email, intent, feeling, movement, material, consented_at, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(email) DO UPDATE SET
        intent = excluded.intent,
        feeling = excluded.feeling,
        movement = excluded.movement,
        material = excluded.material,
        consented_at = excluded.consented_at,
        updated_at = excluded.updated_at
    `).bind(id, email, intent, feeling, movement, material, now, now, now).run();
  } catch {
    return json({ error: 'The interest list is temporarily unavailable.' }, 503);
  }

  return json({ ok: true });
}

export function onRequest() {
  return json({ error: 'Method not allowed.' }, 405);
}

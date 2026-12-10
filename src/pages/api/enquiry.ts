// Contact form endpoint: saves the enquiry in the QuantWeb CRM (the owner's "Enquiries" tab). The email to the owner
// is sent separately by Web3Forms, straight from the visitor's browser (its free plan doesn't accept server requests).
import type { APIRoute } from 'astro';
import { CRM } from '../../data/crm';

export const prerender = false;

const text = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
const reply = (status: number, message: string) =>
  new Response(JSON.stringify({ ok: status < 300, message }), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export const POST: APIRoute = async ({ request }) => {
  let f: Record<string, unknown>;
  try { f = await request.json(); } catch { return reply(400, 'Something went wrong. Please try again.'); }
  // Bots fill every field, people never see this one: pretend it worked and drop it.
  if (text(f.website, 200)) return reply(200, 'ok');
  const name = text(f.name, 120), email = text(f.email, 200), phone = text(f.phone, 40), item = text(f.item, 200), message = text(f.message, 5000);
  const interests = (Array.isArray(f.interests) ? f.interests : []).map((x) => text(x, 40)).filter(Boolean).slice(0, 8);
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !message) return reply(400, 'Please add your name, a valid email address and a message.');

  const res = await fetch(`${CRM.url}/rest/v1/rpc/submit_enquiry`, {
    method: 'POST',
    headers: { apikey: CRM.key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_bid: CRM.business, p_name: name, p_email: email, p_phone: phone, p_interests: interests, p_item: item, p_message: message }),
    signal: AbortSignal.timeout(8000),
  }).catch((e) => { console.error('[enquiry] CRM unreachable:', (e as Error).message); return null; });
  if (!res?.ok) {
    const detail = res ? await res.text() : '';
    console.error('[enquiry] not saved:', res?.status, detail.slice(0, 300));
    // the database's own wording for "too many enquiries" is fine to show; anything else gets a generic line
    const limit = /Too many enquiries[^"]*/.exec(detail)?.[0];
    return reply(limit ? 429 : 502, limit ? `${limit}.` : 'Sorry, that didn’t send. Please try again, or give us a call.');
  }

  return reply(200, 'ok');
};

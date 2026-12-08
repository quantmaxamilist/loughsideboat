// Contact form endpoint. Saves the enquiry in the QuantWeb CRM (the owner's "Enquiries" tab), then, if email is set
// up, emails it to the owner with Reply-To set to the visitor so he can just hit reply.
// Email needs two Vercel environment variables: RESEND_API_KEY (a Resend sending key) and ENQUIRY_TO (where to
// send, e.g. the owner's inbox). Without them enquiries are still saved and shown in the CRM.
import type { APIRoute } from 'astro';
import { CRM } from '../../data/crm';

export const prerender = false;

const text = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
const reply = (status: number, message: string) =>
  new Response(JSON.stringify({ ok: status < 300, message }), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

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

  const key = process.env.RESEND_API_KEY, to = process.env.ENQUIRY_TO;
  if (key && to) {
    const rows: [string, string][] = [['Name', name], ['Email', email], ['Phone', phone || '-'], ['Interested in', interests.join(', ') || '-'], ['Boat or trailer', item || '-']];
    const body = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${message}\n\n(Also saved in your dashboard under Enquiries.)`;
    const html = `<table cellpadding="4" style="font:15px/1.5 sans-serif">${rows.map(([k, v]) => `<tr><td style="color:#666">${k}</td><td><b>${esc(v)}</b></td></tr>`).join('')}</table>`
      + `<p style="font:15px/1.6 sans-serif;white-space:pre-wrap">${esc(message)}</p><p style="font:13px sans-serif;color:#666">Also saved in your dashboard under Enquiries. Reply to this email to answer ${esc(name)}.</p>`;
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.ENQUIRY_FROM || 'Loughside website <enquiries@crm.quantweb.co.uk>',
        to: to.split(',').map((x) => x.trim()).filter(Boolean),
        reply_to: email,
        subject: `Website enquiry from ${name}${item ? ` – ${item.split(' · ')[0]}` : ''}`,
        text: body, html,
      }),
      signal: AbortSignal.timeout(8000),
    }).then(async (r) => { if (!r.ok) console.error('[enquiry] email failed:', r.status, (await r.text()).slice(0, 300)); })
      .catch((e) => console.error('[enquiry] email failed:', (e as Error).message));
  }
  return reply(200, 'ok');
};

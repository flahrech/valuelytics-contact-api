import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', 'https://valuelyticsinc.com');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { firstName, lastName, email, businessName, businessType, interest, message } = req.body;

  if (!firstName || !email) {
    return res.status(400).json({ error: 'First name and email are required.' });
  }

  try {
    const { error } = await resend.emails.send({
      from: 'Valuelytics Contact Form <noreply@valuelyticsinc.com>',
      to: ['fahd@valuelyticsinc.com'],
      reply_to: email,
      subject: `New Contact: ${firstName} ${lastName} — ${businessName || 'Unknown Business'}`,
      html: `
        <h2 style="font-family:sans-serif">New Contact Form Submission</h2>
        <table style="font-family:sans-serif;font-size:14px;border-collapse:collapse;width:100%;max-width:600px">
          <tr><td style="padding:10px;border:1px solid #ddd;font-weight:bold;background:#f9f9f9">Name</td>
              <td style="padding:10px;border:1px solid #ddd">${firstName} ${lastName}</td></tr>
          <tr><td style="padding:10px;border:1px solid #ddd;font-weight:bold;background:#f9f9f9">Email</td>
              <td style="padding:10px;border:1px solid #ddd"><a href="mailto:${email}">${email}</a></td></tr>
          <tr><td style="padding:10px;border:1px solid #ddd;font-weight:bold;background:#f9f9f9">Business Name</td>
              <td style="padding:10px;border:1px solid #ddd">${businessName || '—'}</td></tr>
          <tr><td style="padding:10px;border:1px solid #ddd;font-weight:bold;background:#f9f9f9">Business Type</td>
              <td style="padding:10px;border:1px solid #ddd">${businessType || '—'}</td></tr>
          <tr><td style="padding:10px;border:1px solid #ddd;font-weight:bold;background:#f9f9f9">Interested In</td>
              <td style="padding:10px;border:1px solid #ddd">${interest || '—'}</td></tr>
          <tr><td style="padding:10px;border:1px solid #ddd;font-weight:bold;background:#f9f9f9">Message</td>
              <td style="padding:10px;border:1px solid #ddd">${message || '—'}</td></tr>
        </table>
      `,
    });

    if (error) {
      console.error('Resend error:', error);
      return res.status(500).json({ error: 'Failed to send email.' });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Server error:', err);
    return res.status(500).json({ error: 'Server error.' });
  }
}

import type { H3Event } from 'h3'

export interface Email {
  to: string
  subject: string
  html: string
  text: string
}

interface EmailContent {
  to: string
  subject: string
  /** Plain text. Line breaks are kept and HTML is escaped. */
  paragraphs: string[]
  link: { label: string, url: string }
}

/** Resend's limit for one request. */
const BATCH_SIZE = 100

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }
const escapeHtml = (text: string) => text.replace(/[&<>"']/g, character => ENTITIES[character]!)

export function composeEmail({ to, subject, paragraphs, link }: EmailContent): Email {
  const body = paragraphs
    .map(text => `<p style="margin:0 0 20px">${escapeHtml(text).replaceAll('\n', '<br>')}</p>`)
    .join('')

  return {
    to,
    subject,
    text: [...paragraphs, `${link.label}: ${link.url}`, 'Ogè'].join('\n\n'),
    html: `<!doctype html><html lang="en"><body style="margin:0;padding:32px 20px;background:#fff;color:#141412;font:16px/1.5 Helvetica,Arial,sans-serif">
<div style="max-width:520px;margin:0 auto">
<p style="margin:0 0 28px;font:32px/1 Georgia,serif">Ogè</p>
${body}
<p style="margin:28px 0"><a href="${escapeHtml(link.url)}" style="display:inline-block;padding:14px 22px;background:#141412;color:#fff;text-decoration:none">${escapeHtml(link.label)}</a></p>
</div></body></html>`
  }
}

export function emailIsSetUp(event: H3Event) {
  const { resendApiKey, emailFrom } = useRuntimeConfig(event)
  return !!resendApiKey && !!emailFrom
}

/** Never throws. Failures are logged without the address, and the unsent emails are returned. */
export async function sendEmails(event: H3Event, emails: Email[]): Promise<Email[]> {
  if (!emailIsSetUp(event)) {
    for (const { subject } of emails) console.warn('Email not sent, Resend is not set up:', subject)
    return emails
  }
  const { resendApiKey, emailFrom } = useRuntimeConfig(event)
  const unsent: Email[] = []
  for (let start = 0; start < emails.length; start += BATCH_SIZE) {
    const batch = emails.slice(start, start + BATCH_SIZE)
    try {
      const response = await fetch('https://api.resend.com/emails/batch', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${resendApiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(batch.map(email => ({ ...email, from: emailFrom })))
      })
      if (response.ok) continue
      console.error('Resend refused an email:', response.status, batch[0]!.subject)
    } catch {
      console.error('Resend could not be reached:', batch[0]!.subject)
    }
    unsent.push(...batch)
  }
  return unsent
}

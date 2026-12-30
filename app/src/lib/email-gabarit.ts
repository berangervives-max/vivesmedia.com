// Gabarit unique des emails du site : blanc, encre, orange réservé au bouton.
// Tableaux et styles en ligne pour Gmail, Outlook et Apple Mail.
export const SITE = 'https://vivesmedia.com'

export const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string))

/** Un objet d'email tient sur une ligne : on retire les retours saisis par un visiteur. */
export const uneLigne = (s: unknown) => String(s ?? '').replace(/[\r\n]+/g, ' ').trim()

export const prenom = (nom: string) => uneLigne(nom).split(' ')[0] || ''

const P = "font-family:'Instrument Sans','Segoe UI',Helvetica,Arial,sans-serif;"

export const paragraphe = (html: string) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.55;color:#141414">${html}</p>`

export const bouton = (texte: string, url: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px"><tr><td bgcolor="#ff5c22" style="background:#ff5c22;border-radius:6px"><a href="${esc(url)}" style="${P}display:inline-block;padding:14px 22px;font-size:16px;font-weight:600;color:#141414;text-decoration:none">${esc(texte)}</a></td></tr></table>`

/** Récapitulatif en deux colonnes. Les lignes vides sont retirées. */
export const fiche = (lignes: [string, unknown][]) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;border-top:1px solid #e2e2df">${lignes
    .filter(([, v]) => String(v ?? '').trim() !== '')
    .map(([k, v]) => `<tr><td valign="top" width="34%" style="padding:12px 12px 12px 0;border-bottom:1px solid #e2e2df;font-size:15px;line-height:1.5;color:#63635f">${esc(k)}</td><td valign="top" style="padding:12px 0;border-bottom:1px solid #e2e2df;font-size:15px;line-height:1.5;color:#141414;white-space:pre-line">${esc(v)}</td></tr>`)
    .join('')}</table>`

export function gabarit(o: { titre: string; corps: string; apercu?: string; signature?: boolean; pied?: string }) {
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;background:#f5f5f4"><div style="display:none;max-height:0;overflow:hidden">${esc(o.apercu ?? '')}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f5f5f4"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;${P}">
<tr><td bgcolor="#ffffff" style="background:#ffffff;border:1px solid #e2e2df;border-radius:6px;padding:32px 28px 28px">
<p style="margin:0 0 28px;font-size:15px;font-weight:700;color:#141414">vivesmedia.com</p>
<h1 style="margin:0 0 20px;font-family:Archivo,'Segoe UI',Helvetica,Arial,sans-serif;font-size:28px;line-height:1.15;font-weight:500;letter-spacing:-.02em;color:#141414">${o.titre}</h1>
${o.corps}${o.signature === false ? '' : `<p style="margin:8px 0 0;font-size:16px;line-height:1.5;color:#141414"><b>Béranger Vivès</b><br><span style="color:#63635f">Sites, référencement, emails</span><br><a href="${SITE}" style="color:#141414">vivesmedia.com</a></p>`}
</td></tr>${o.pied ? `<tr><td style="padding:18px 28px;font-size:13px;line-height:1.5;color:#63635f">${o.pied}</td></tr>` : ''}
</table></td></tr></table></body></html>`
}

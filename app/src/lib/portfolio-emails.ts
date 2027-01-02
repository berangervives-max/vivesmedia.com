import type { Preuve, Silencieux } from '@/lib/dossier'

// Emails du portfolio, à la même direction artistique que les pages.
// Tableaux et styles en ligne : lisibles dans Gmail, Outlook et Apple Mail.
const SITE = 'https://vivesmedia.com'
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string))
const ligne = (s: string) => s.replace(/[\r\n]+/g, ' ')
const quand = (d: string) => new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Paris' }).format(new Date(d))
const prenom = (n: string) => n.trim().split(' ')[0]
const T = "font-family:Bric,'Arial Black',Arial,sans-serif;font-weight:800;letter-spacing:-.035em;"
const C = "font-family:Inst,'Segoe UI',Helvetica,Arial,sans-serif;"
const PAGES: Record<string, string> = { portfolio: 'Portfolio', connecteur: 'Le connecteur IA', dossier: 'Dossier complet' }

export type Email = { sujet: string; html: string }

function gabarit(o: { apercu: string; titre: string; intro: string; fond?: 'bleu' | 'orange'; corps: string; pied: string }) {
  const orange = o.fond === 'orange'
  const bg = orange ? '#ff5c22' : '#2747ff', enc = orange ? '#111319' : '#ffffff'
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${o.titre.replace(/<br>/g, " ")}</title>
<style>@font-face{font-family:Bric;font-weight:800;src:url(${SITE}/portfolio/bricolage.woff2) format('woff2')}@font-face{font-family:Inst;font-weight:400 700;src:url(${SITE}/portfolio/instrument.woff2) format('woff2')}
@media(max-width:600px){.p{padding-left:24px!important;padding-right:24px!important}.h{font-size:44px!important}.b a{display:block!important}.o{padding:0!important}.r{border-radius:0!important}}</style></head>
<body style="margin:0;background:#e9edf8"><div style="display:none;max-height:0;overflow:hidden">${esc(o.apercu)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#e9edf8"><tr><td align="center" class="o" style="padding:32px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px">
<tr><td class="p r" bgcolor="${bg}" style="background:${bg};border-radius:28px 28px 0 0;padding:30px 40px 42px;color:${enc}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="${T}font-size:20px;color:${enc}">Béranger Vivès</td><td align="right"><img src="${SITE}/portfolio/portrait-rond.jpg" width="64" height="64" alt="" style="display:block;border-radius:64px;border:3px solid #ffffff"></td></tr></table>
<h1 class="h" style="${T}margin:34px 0 0;font-size:56px;line-height:.95;letter-spacing:-.05em;color:${enc}">${o.titre}</h1>
<p style="${C}margin:18px 0 0;font-size:18px;line-height:1.5;color:${enc}">${o.intro}</p></td></tr>
<tr><td class="p r" bgcolor="#ffffff" style="background:#ffffff;border-radius:0 0 28px 28px;padding:34px 40px 40px;${C}font-size:17px;line-height:1.5;color:#111319">${o.corps}</td></tr>
<tr><td class="p" style="padding:22px 40px 10px;${C}font-size:14px;line-height:1.5;color:#565d70">${o.pied}</td></tr></table></td></tr></table></body></html>`
}
const bouton = (t: string, url: string) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:26px"><tr><td class="b"><a href="${esc(url)}" style="${C}display:inline-block;background:#ff5c22;color:#111319;border-radius:99px;padding:19px 32px;font-size:17px;font-weight:700;text-decoration:none;text-align:center">${t}</a></td></tr></table>`
const fiche = (l: [string, string][]) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#e4e9ff;border-radius:18px">${l.map(([k, v], i) => `<tr><td style="${C}padding:${i ? 12 : 20}px 22px ${i === l.length - 1 ? 20 : 12}px;${i ? 'border-top:1px solid #c5cffb;' : ''}"><span style="font-size:14px;color:#565d70">${k}</span><br><b style="font-size:17px;word-break:break-word">${esc(v)}</b></td></tr>`).join('')}</table>`
const h2 = (t: string) => `<h2 style="${T}margin:32px 0 12px;font-size:25px;line-height:1.1">${t}</h2>`

/** Au signataire : son exemplaire, avec les informations qu'il a remplies. */
export function emailSignataire(p: Preuve): Email {
  const dossier = p.niveau === 'dossier', demande = p.statut === 'demande'
  const pied = `Vous recevez cet email parce que cette adresse a été saisie sur vivesmedia.com/portfolio. Ces informations sont gardées deux ans. Ce n’était pas vous, ou vous voulez les effacer ? Répondez à cet email, je m’en occupe.`
  const infos: [string, string][] = [['Prénom et nom', p.nom], ['Entreprise', p.entreprise], ['Email', p.email], [demande ? 'Demande envoyée le' : 'Signé le', quand(p.date)]]
  const fin = `<p style="margin:0">Une question sur un projet, ou un poste à me présenter ? Répondez à cet email, je vous lis moi-même.</p><p style="margin:18px 0 0"><b>Béranger Vivès</b><br>Chargé de marketing digital</p>`
  if (demande) return {
    sujet: 'Votre demande d’accès est bien arrivée',
    html: gabarit({ apercu: 'Je vous réponds personnellement.', titre: `Merci ${esc(prenom(p.nom))}.`, intro: 'Votre demande d’accès est bien arrivée. Pour votre entreprise, je réponds moi-même à chaque demande.', corps: `${fiche(infos)}<div style="height:28px"></div>${fin}`, pied }),
  }
  const corps = `${fiche([...infos, ['Accès ouvert', dossier ? 'Dossier complet, pendant 7 jours' : 'Portfolio, pendant 30 jours']])}
${bouton(dossier ? 'Revoir le dossier' : 'Revoir le portfolio', `${SITE}/portfolio${dossier ? '/dossier' : ''}`)}
${h2('Ce que vous avez signé')}${p.texte.map(t => `<p style="margin:0 0 10px;font-size:16px">${esc(t)}</p>`).join('')}<p style="margin:14px 0 0;font-size:14px;color:#565d70">Référence : ${esc(p.id)}</p>
${h2('Et maintenant ?')}${fin}`
  return {
    sujet: dossier ? 'Votre exemplaire signé et l’accès au dossier' : 'Votre exemplaire signé et l’accès à mon portfolio',
    html: gabarit({
      apercu: `${prenom(p.nom)}, voici votre exemplaire signé.`, titre: `Merci ${esc(prenom(p.nom))},<br>c’est signé.`,
      intro: dossier ? 'Le dossier complet vous est ouvert. Voici votre exemplaire de l’engagement, avec les informations que vous avez remplies.' : 'Mon portfolio vous est ouvert. Voici votre exemplaire de l’engagement, avec les informations que vous avez remplies.',
      corps, pied,
    }),
  }
}

/** À Béranger : une signature ou une demande vient d'arriver. */
export function emailAlerteSignature(p: Preuve): Email {
  const demande = p.statut === 'demande', dossier = p.niveau === 'dossier'
  return {
    sujet: ligne(`${demande ? 'Demande d’accès à valider' : dossier ? 'Dossier ouvert' : 'Portfolio ouvert'} : ${p.nom}, ${p.entreprise}`),
    html: gabarit({
      apercu: `${p.nom}, ${p.entreprise}`, fond: demande ? 'orange' : 'bleu',
      titre: demande ? 'Une demande à valider.' : `${esc(prenom(p.nom))} vous lit.`,
      intro: demande ? `${esc(p.entreprise)} figure dans votre liste de concurrents directs. L’accès n’a pas été ouvert.` : `${esc(p.nom)} vient de signer et d’ouvrir ${dossier ? 'le dossier complet du connecteur IA' : 'votre portfolio'}.`,
      corps: `${fiche([['Personne', p.nom], ['Entreprise', p.entreprise], ['Email', p.email], ['Date', quand(p.date)]])}${bouton(`Écrire à ${esc(prenom(p.nom))}`, `mailto:${encodeURIComponent(p.email)}`)}<p style="margin:26px 0 0;font-size:14px;color:#565d70">Référence : ${esc(p.id)}<br>Empreinte du texte signé : <span style="word-break:break-all">${esc(p.empreinte)}</span></p>`,
      pied: 'Alerte automatique de votre portfolio.',
    }),
  }
}

/** À Béranger : ces personnes ont lu, sans écrire par le portfolio. */
export function emailSansMessage(l: Silencieux[]): Email {
  const un = l.length === 1
  const carte = (s: Silencieux) => {
    const pages = [...new Set(s.ouvertures.map(o => PAGES[o.page] ?? o.page))].join(', ')
    const corps = `Bonjour ${prenom(s.nom)},\n\nVous avez consulté mon portfolio, merci pour votre lecture.\n\nAvez-vous des questions sur un projet ? Je peux vous le présenter en quinze minutes, par téléphone ou en visio.\n\nBonne journée,\nBéranger Vivès`
    return `<div style="margin-bottom:34px">${fiche([['Personne', `${s.nom}, ${s.entreprise}`], ['Pages ouvertes', pages], ['Première lecture', quand(s.ouvertures[0].date)], ['Dernière lecture', quand(s.ouvertures.at(-1)!.date)]])}${bouton(`Relancer ${esc(prenom(s.nom))}`, `mailto:${encodeURIComponent(s.email)}?subject=${encodeURIComponent('Suite à votre lecture de mon portfolio')}&body=${encodeURIComponent(corps)}`)}</div>`
  }
  return {
    sujet: ligne(un ? `${l[0].nom} a lu votre portfolio sans vous écrire` : `${l.length} personnes ont lu votre portfolio sans vous écrire`),
    html: gabarit({
      apercu: 'Un bouton ouvre la relance déjà rédigée.', fond: 'orange', titre: un ? `${esc(prenom(l[0].nom))} a lu, sans écrire.` : `${l.length} lecteurs, sans message.`,
      intro: 'Trois jours ont passé depuis la première lecture. C’est le bon moment pour relancer.',
      corps: `${l.map(carte).join('')}<p style="margin:0;font-size:15px;color:#565d70">Je vérifie seulement les messages envoyés depuis le portfolio. Regardez aussi votre boîte mail avant de relancer. Le bouton ouvre un email prêt à relire, rien ne part tout seul.</p>`,
      pied: 'Alerte automatique de votre portfolio. Une seule par personne.',
    }),
  }
}

/** À Béranger : message envoyé depuis le portfolio. */
export function emailMessage(v: { nom: string; email: string; entreprise: string }, sujet: string, texte: string): Email {
  return {
    sujet: ligne(`${sujet} : ${v.nom}, ${v.entreprise}`),
    html: gabarit({
      apercu: texte.slice(0, 120), titre: `${esc(prenom(v.nom))} vous écrit.`, intro: esc(sujet),
      corps: `<p style="margin:0 0 28px;font-size:19px;line-height:1.55;white-space:pre-line">${esc(texte)}</p>${fiche([['Personne', v.nom], ['Entreprise', v.entreprise], ['Email', v.email]])}${bouton(`Répondre à ${esc(prenom(v.nom))}`, `mailto:${encodeURIComponent(v.email)}`)}`,
      pied: 'Message envoyé depuis votre portfolio. Répondre à cet email écrit directement à cette personne.',
    }),
  }
}

/** À Béranger : quelqu'un a cliqué sur un lien de sa candidature. */
export function emailClic(entreprise: string, lieu: string, clics: { lieu: string; date: string }[]): Email {
  const derniers = clics.slice(-6).reverse()
  return {
    sujet: ligne(`Clic dans votre candidature : ${entreprise}, depuis ${lieu}`),
    html: gabarit({
      apercu: `${entreprise} a ouvert votre portfolio depuis ${lieu}.`, titre: 'On regarde votre candidature.',
      intro: `Quelqu’un a cliqué sur le lien préparé pour ${esc(entreprise)}, depuis ${esc(lieu)}.`,
      corps: `${fiche([['Entreprise', entreprise], ['Endroit du clic', lieu], ['Date', quand(clics.at(-1)!.date)], ['Clics notés en tout', String(clics.length)]])}${clics.length > 1 ? `${h2('Les derniers clics')}${derniers.map(c => `<p style="margin:0 0 8px;font-size:16px">${esc(quand(c.date))}, depuis ${esc(c.lieu)}</p>`).join('')}` : ''}`,
      pied: 'Alerte automatique de votre portfolio. Une seule par heure et par emplacement. Le lien peut avoir été transféré : seule une signature donne le nom de la personne.',
    }),
  }
}

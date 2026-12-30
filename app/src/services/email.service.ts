import { bouton, esc, fiche, gabarit, paragraphe, prenom, uneLigne, SITE } from '@/lib/email-gabarit'
import { libelle } from '@/lib/libelles-devis'
import { entetesDesinscription, lienDesinscription } from '@/lib/desinscription'

const RESEND_API_KEY = process.env.RESEND_API_KEY
// Domaine vivesmedia.com vérifié dans Resend : envoi possible vers n'importe qui.
const FROM = 'Béranger Vivès <contact@vivesmedia.com>'
// Le domaine n'a pas de boîte de réception : toute réponse doit revenir sur cette adresse (reply_to).
export const ADMIN = 'berangervives@gmail.com'

export async function send(to: string, subject: string, html: string, options: { from?: string; replyTo?: string; headers?: Record<string, string> } = {}): Promise<boolean> {
  if (!to) return false
  if (!RESEND_API_KEY || RESEND_API_KEY === 're_PLACEHOLDER') {
    console.log('[email] RESEND_API_KEY manquante, email non envoyé:', { subject })
    return false
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: options.from ?? FROM, to, subject: uneLigne(subject), html, reply_to: options.replyTo ?? ADMIN, ...(options.headers ? { headers: options.headers } : {}) }),
    })
    if (!res.ok) console.error('[email] Erreur Resend:', await res.text())
    return res.ok
  } catch (err) {
    console.error('[email] envoi impossible:', err)
    return false
  }
}

export async function sendDevisReceived(d: { nom: string; email: string; telephone?: string; service?: string; budget?: string; message?: string }) {
  const recap: [string, unknown][] = [['Projet', libelle(d.service)], ['Budget', libelle(d.budget)], ['Téléphone', d.telephone], ['Message', d.message]]
  await Promise.all([
    send(ADMIN, `Demande de devis : ${d.nom}`, gabarit({
      titre: `${esc(d.nom)} demande un devis`, apercu: libelle(d.service), signature: false,
      corps: fiche([['Email', d.email], ...recap]) + paragraphe('Répondez à cet email : votre réponse part directement chez cette personne.') + bouton('Ouvrir la demande', `${SITE}/cms/devis`),
    }), { from: 'vivesmedia.com <contact@vivesmedia.com>', replyTo: d.email }),
    send(d.email, 'Votre demande de devis est bien arrivée', gabarit({
      titre: `Merci ${esc(prenom(d.nom))}, j’ai bien reçu votre demande`, apercu: 'Je vous réponds sous 24 h.',
      corps: paragraphe('Je la lis moi-même et je vous réponds sous 24 h, du lundi au vendredi. Voici ce que vous m’avez envoyé :') + fiche(recap)
        + paragraphe('Un détail à ajouter, une adresse de site à me montrer ? Répondez simplement à cet email.'),
    })),
  ])
}

export async function sendLeadConfirmation(lead: { email: string; source?: string }) {
  await Promise.all([
    send(ADMIN, `Nouveau contact : ${lead.email}`, gabarit({
      titre: 'Une personne a laissé son email', signature: false, corps: fiche([['Email', lead.email], ['Depuis', lead.source || 'accueil']]),
    }), { from: 'vivesmedia.com <contact@vivesmedia.com>', replyTo: lead.email }),
    send(lead.email, 'C’est noté, je vous réponds sous 24 h', gabarit({
      titre: 'C’est noté', corps: paragraphe('J’ai bien reçu votre adresse. Je vous écris sous 24 h, du lundi au vendredi.') + bouton('Réserver un appel de 30 min', `${SITE}/contact`),
    })),
  ])
}

/** Juste après un paiement : confirmation au client, alerte à Béranger. */
export async function sendCommandePayee(c: { nom: string; email: string; offre: string; montant: number; mensuel: boolean; telephone?: string; entreprise?: string; site?: string; factureCreee: boolean; guides?: { nom: string; ou: string; lien: string }[] }) {
  const prix = `${c.montant.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €${c.mensuel ? ' par mois' : ''}`
  await Promise.all([
    send(ADMIN, `Paiement reçu : ${c.offre}, ${prix}`, gabarit({
      titre: `${esc(c.nom || c.email)} vient de payer`, signature: false,
      corps: fiche([['Offre', c.offre], ['Montant', prix], ['Email', c.email], ['Téléphone', c.telephone], ['Entreprise', c.entreprise], ['Site actuel', c.site]])
        + paragraphe(c.factureCreee ? 'La facture est créée dans Abby.' : '<b>La facture n’a pas été créée dans Abby.</b> Elle est à faire à la main.') + bouton('Voir la commande', `${SITE}/cms/commandes`),
    }), { from: 'vivesmedia.com <contact@vivesmedia.com>', replyTo: c.email }),
    c.guides?.length ? send(c.email, c.guides.length > 1 ? 'Vos quatre guides sont prêts' : `Votre guide : ${c.guides[0].nom}`, gabarit({
      titre: c.guides.length > 1 ? `${c.nom ? `${esc(prenom(c.nom))}, vos` : 'Vos'} guides sont prêts` : `${c.nom ? `${esc(prenom(c.nom))}, votre` : 'Votre'} guide est prêt`,
      apercu: c.guides.length > 1 ? 'Les liens pour les ouvrir et les télécharger.' : 'Le lien pour l’ouvrir et le télécharger.',
      corps: (c.guides.length > 1
        ? paragraphe('Merci pour votre achat. Commencez par vos deux fiches : elles sont gratuites. Les publicités viennent ensuite.')
          + c.guides.map(g => paragraphe(`<b>${esc(g.nom)}</b><br/><a href="${g.lien}" style="color:#141414">Ouvrir le guide</a> &nbsp; <a href="${g.lien}&telecharger=1" style="color:#141414">Le télécharger</a>`)).join('')
          + paragraphe('Vos réponses restent enregistrées dans le navigateur où vous ouvrez chaque guide. Ces liens sont personnels : gardez cet email.')
        : paragraphe(`Merci pour votre achat. ${esc(c.guides[0].ou)} Vos réponses y restent enregistrées.`)
          + bouton('Ouvrir mon guide', c.guides[0].lien) + paragraphe(`<a href="${c.guides[0].lien}&telecharger=1" style="color:#141414">Télécharger le guide</a> pour le garder sur votre ordinateur. Ce lien est personnel : gardez cet email.`))
        + fiche([['Offre', c.offre], ['Montant', prix]]) + paragraphe('Votre facture vous est envoyée à part. Vous êtes bloqué à une étape ? Répondez à cet email.'),
    })) : send(c.email, 'Votre paiement est confirmé', gabarit({
      titre: `Merci${c.nom ? ` ${esc(prenom(c.nom))}` : ''}, c’est confirmé`, apercu: `${c.offre}, ${prix}`,
      corps: fiche([['Offre', c.offre], ['Montant', prix]]) + paragraphe('Je vous écris sous 24 h, du lundi au vendredi, pour démarrer. Votre facture vous est envoyée à part.')
        + paragraphe('Une question d’ici là ? Répondez à cet email.'),
    })),
  ])
}

/** Deux jours après l'achat du guide, si la personne n'a pas été remboursée. */
export async function sendGuideReprise(c: { nom: string; email: string; guide: string }) {
  return send(c.email, 'Votre fiche dans ChatGPT : où en êtes-vous ?', gabarit({
    titre: `${c.nom ? `${esc(prenom(c.nom))}, où` : 'Où'} en est votre fiche ?`, apercu: 'Le guide reprend là où vous vous êtes arrêté.',
    corps: paragraphe('Vous avez acheté le guide il y a deux jours. Si votre fiche est déjà demandée, vous n’avez rien à faire.')
      + paragraphe('Sinon, commencez par l’étape 2 : cherchez votre entreprise dans ChatGPT. Le guide reprend là où vous vous êtes arrêté, si vous l’ouvrez avec le même navigateur.')
      + bouton('Reprendre mon guide', c.guide) + paragraphe('Vous êtes bloqué ? Répondez à cet email avec le numéro de l’étape et une capture d’écran.'),
  }))
}

/** Un mois après l'achat : le premier contrôle des résultats. */
export async function sendGuideBilan(c: { nom: string; email: string; guide: string }) {
  return send(c.email, 'Votre fiche dans ChatGPT : le premier contrôle', gabarit({
    titre: 'Trois points à regarder ce mois-ci', apercu: 'L’étape 7 du guide vous montre où cliquer.',
    corps: paragraphe(`Bonjour${c.nom ? ` ${esc(prenom(c.nom))}` : ''},`) + paragraphe('Vous avez acheté le guide il y a un mois. Si votre fiche est publiée, voici ce qu’il faut regarder :')
      + fiche([['Dans ChatGPT', 'Les mentions de votre entreprise et les clics vers votre site'], ['Dans Google Analytics', 'Les visites du canal « AI Assistant »'], ['Dans un chat temporaire', 'Les réponses aux questions que posent vos clients']])
      + bouton('Ouvrir mon guide', c.guide) + paragraphe('Votre fiche n’est pas encore publiée ? Répondez à cet email et dites-moi ce qui vous bloque.') + paragraphe('C’est mon dernier email au sujet de ce guide.'),
  }))
}

export async function sendFacture(f: { client_email: string; client_nom: string; numero: string; montant_ttc: number; stripe_payment_link?: string | null }) {
  return send(f.client_email, `Facture ${f.numero}`, gabarit({
    titre: `Votre facture ${esc(f.numero)}`,
    corps: paragraphe(`Bonjour ${esc(prenom(f.client_nom))},`) + fiche([['Facture', f.numero], ['Montant à régler', `${Number(f.montant_ttc).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €`]])
      + (f.stripe_payment_link ? bouton('Payer en ligne', f.stripe_payment_link) : '') + paragraphe('Une question sur cette facture ? Répondez à cet email.'),
  }))
}

export async function sendFollowup(client: { email: string; nom: string }) {
  return send(client.email, 'Votre projet de site', gabarit({
    titre: 'Où en est votre projet ?',
    corps: paragraphe(`Bonjour ${esc(prenom(client.nom))},`) + paragraphe('Vous m’avez écrit au sujet de votre site. Est-ce toujours d’actualité ? Répondez par oui, par non ou par une question, une ligne suffit.')
      + bouton('Choisir un créneau de 30 min', `${SITE}/contact`),
  }))
}

export async function sendTestimonialRequest(client: { email: string; nom: string }) {
  return send(client.email, 'Votre avis sur notre travail', gabarit({
    titre: 'Deux minutes pour un avis ?',
    corps: paragraphe(`Bonjour ${esc(prenom(client.nom))},`) + paragraphe('Votre site est en ligne depuis quelque temps. Dites-moi ce qui vous a plu et ce qui pourrait être mieux : votre avis aide les prochains clients à choisir.')
      + bouton('Laisser un avis sur Google', 'https://g.page/r/CVrzNHW-E9f0EAE/review'),
  }))
}

export async function sendInscriptionLettre(email: string) {
  return send(email, 'Vous êtes inscrit à la lettre', gabarit({
    titre: 'Votre inscription est notée', corps: paragraphe('Un email par mois au plus, avec quelque chose à essayer le jour même.') + paragraphe('Vous avez déjà un site ? Répondez avec son adresse, je vous dis ce que j’en pense.'),
    pied: `Ce n’était pas vous ? <a href="${lienDesinscription(email).page}" style="color:#63635f">Se désinscrire</a>`,
  }), { headers: entetesDesinscription(email) })
}

export async function sendOverdueAlert(factures: { numero: string; client_nom: string; montant_ttc: number; date_echeance: string }[]) {
  if (!factures.length) return
  const rows = factures.map(f => `<tr><td>${f.numero}</td><td>${esc(f.client_nom)}</td><td>${f.montant_ttc.toFixed(2)} €</td><td>${f.date_echeance}</td></tr>`).join('')
  await send(ADMIN, `${factures.length} facture(s) impayée(s) — vivesmedia.com`, `
    <h2>Factures en retard</h2>
    <table border="1" cellpadding="8" style="border-collapse:collapse">
      <tr><th>Numéro</th><th>Client</th><th>Montant TTC</th><th>Échéance</th></tr>
      ${rows}
    </table>
  `)
}

export async function sendRevenueReport(data: { mois: string; total: number; payees: number; en_attente: number }) {
  await send(ADMIN, `Rapport revenus ${data.mois} — vivesmedia.com`, `
    <h2>Rapport mensuel — ${data.mois}</h2>
    <p><strong>Total encaissé :</strong> ${data.total.toFixed(2)} €</p>
    <p><strong>Factures payées :</strong> ${data.payees}</p>
    <p><strong>En attente :</strong> ${data.en_attente}</p>
  `)
}

import 'server-only'
import { ENGAGEMENT } from '@/lib/dossier'

export type Champs = { nom?: string; email?: string; entreprise?: string; signature?: string; erreur?: string; attente?: boolean }
export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string))

const CSS = `
@font-face{font-family:B;font-weight:800;font-display:swap;src:url(/portfolio/bricolage.woff2) format('woff2')}
@font-face{font-family:I;font-weight:400 700;font-display:swap;src:url(/portfolio/instrument.woff2) format('woff2')}
*{box-sizing:border-box;min-width:0}html{-webkit-text-size-adjust:100%}
body{margin:0;background:#0a0c16;color:#111319;font:17px/1.5 I,system-ui,sans-serif}
h1,h2{font-family:B,'Arial Black',sans-serif;font-weight:800;letter-spacing:-.035em;margin:0;text-wrap:balance}p,ol,ul{margin:0;padding:0;list-style:none}a{color:inherit}
:focus-visible{outline:3px solid #ff5c22;outline-offset:3px}
header{height:68px;color:#fff;border-bottom:1px solid rgba(255,255,255,.12)}header div{width:min(1240px,100% - 40px);height:100%;margin:auto;display:flex;align-items:center;justify-content:space-between}header a{text-decoration:none;font-weight:600;font-size:15.5px;display:flex;gap:8px;align-items:center;min-height:44px}header b{font:800 21px B;letter-spacing:-.03em}
main{width:min(1240px,100% - 40px);margin:auto;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,560px);gap:64px;padding:56px 0 72px;align-items:start}
.l{color:#fff;position:sticky;top:48px}.l h1{font-size:clamp(38px,4.6vw,64px);line-height:1}.l>p{margin-top:20px;color:#c9d0e6;max-width:34em}
.pr{margin-top:36px;border-radius:22px;background:#2747ff;padding:26px 28px 6px}.pr h2{font-size:22px;margin-bottom:12px}.pr li{display:flex;gap:16px;padding:13px 0;border-top:1px solid rgba(255,255,255,.28);font-weight:600}.pr li b{font:800 19px/1.35 B;width:22px;color:#b9c5ff}
form,.ok{background:#fff;border-radius:26px;padding:34px}form h2,.ok h2{font-size:29px;line-height:1.1}
.en{margin:18px 0 26px;background:#eef1f8;border-radius:16px;padding:8px 22px}.en li{padding:12px 0 12px 34px;position:relative;border-top:1px solid #d6dcea;font-size:15.500px;counter-increment:e}.en li:first-child{border:0}.en li::before{content:counter(e);position:absolute;left:0;font:800 19px/1.25 B;color:#2747ff}
label{display:block;font-weight:700;font-size:15.500px;margin-top:16px}input[type=text],input[type=email]{display:block;width:100%;height:52px;margin-top:6px;border:1.5px solid #8d95aa;border-radius:12px;padding:0 15px;font:500 17px I;color:#111319;background:#fff}
.sg{border:0!important;border-bottom:2px solid #111319!important;border-radius:0!important;height:66px!important;padding:0 4px!important;font:400 32px 'Segoe Script','Snell Roundhand','Bradley Hand','Dancing Script',cursive!important}.sg::placeholder{font:500 17px I;color:#565d70}
.ck{display:flex;gap:12px;font-weight:500;align-items:flex-start;margin-top:24px;line-height:1.4}.ck input{width:24px;height:24px;flex:none;margin:0;accent-color:#2747ff}
button,.bt{margin-top:24px;width:100%;min-height:58px;border:0;border-radius:99px;background:#ff5c22;color:#111319;font:700 17.500px I;cursor:pointer;display:grid;place-items:center;text-decoration:none;transition:.25s}button:hover,.bt:hover{background:#111319;color:#fff}
.er{background:#111319;color:#fff;border-radius:14px;padding:15px 18px;margin:18px 0 0;font-weight:600}.pv{margin-top:20px;font-size:14px;line-height:1.5;color:#565d70}.hp{position:absolute;left:-9999px}
@media(max-width:940px){main{grid-template-columns:minmax(0,1fr);gap:30px;padding:34px 0 44px}.l{position:static}.pr{margin-top:26px;padding:22px 20px 4px}}
@media(max-width:600px){header{height:60px}header b{display:none}form,.ok{margin:0 -8px;padding:26px 18px;border-radius:22px}.en{padding:6px 16px}}`

const DEDANS = ['Les deux journées de conception, heure par heure', 'Huit écrans réels, du QR code à la réponse', 'Les questions posées et les réponses obtenues', 'Dix résultats de calcul vérifiés', 'Les limites rencontrées et mes réponses', 'Les règles de sécurité et de données']

export function pageSignature(c: Champs): string {
  const v = (k: keyof Champs) => `value="${esc(c[k])}"`
  const bloc = c.attente
    ? `<div class="ok" role="status"><h2>Merci, votre demande est transmise.</h2><p style="margin-top:14px">Pour votre entreprise, j’ouvre l’accès moi-même. Je vous réponds par email.</p><a class="bt" href="/portfolio">Revenir au portfolio</a></div>`
    : `<form method="post" action="/portfolio/dossier" autocomplete="on"><h2>Mon engagement de confidentialité</h2>
${c.erreur ? `<p class="er" role="alert">${esc(c.erreur)}</p>` : ''}
<ol class="en">${ENGAGEMENT.map(t => `<li>${esc(t)}</li>`).join('')}</ol>
<label>Prénom et nom<input type="text" name="nom" autocomplete="name" required maxlength="90" ${v('nom')}></label>
<label>Email professionnel<input type="email" name="email" autocomplete="email" inputmode="email" required maxlength="160" ${v('email')}></label>
<label>Entreprise<input type="text" name="entreprise" autocomplete="organization" required maxlength="90" ${v('entreprise')}></label>
<div class="hp" aria-hidden="true"><input type="text" name="site" tabindex="-1" autocomplete="off"></div>
<label>Signature<input class="sg" type="text" name="signature" autocomplete="off" required maxlength="90" placeholder="Recopiez votre prénom et votre nom" ${v('signature')}></label>
<label class="ck"><input type="checkbox" name="accord" value="oui" required><span>J’ai lu cet engagement et je l’accepte.</span></label>
<button type="submit">Signer et ouvrir le dossier</button>
<p class="pv">Béranger Vivès conserve votre nom, votre email, votre entreprise, la date et le texte signé pendant deux ans, comme preuve de cet engagement. Votre lecture n’est pas suivie. Pour consulter, corriger ou supprimer ces données : <a href="mailto:berangervives@gmail.com">berangervives@gmail.com</a>. Vous pouvez aussi saisir la CNIL.</p></form>`
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Dossier confidentiel. Béranger Vivès</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#0a0c16"><style>${CSS}</style></head><body>
<header><div><a href="/portfolio/connecteur-ia"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>Le connecteur IA</a><b>Béranger Vivès</b></div></header>
<main><div class="l"><h1>Le dossier complet, en confiance</h1><p>Certains détails ne sont pas publics. Je les partage avec vous après un engagement simple, à lire et à signer en une minute.</p><div class="pr"><h2>Dans le dossier</h2><ol>${DEDANS.map((t, i) => `<li><b>${i + 1}</b>${t}</li>`).join('')}</ol></div></div>${bloc}</main></body></html>`
}

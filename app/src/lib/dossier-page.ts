import 'server-only'
import { ENGAGEMENT, ENGAGEMENT_ENTREE, type Preuve, type Visiteur } from '@/lib/dossier'

export type Champs = { trace?: string; nom?: string; email?: string; entreprise?: string; signature?: string; erreur?: string; attente?: boolean }
export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string))
const jour = (d: Date) => new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'Europe/Paris' }).format(d)
const heure = (d: Date) => new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(d).replace(':', ' h ')

const BASE = `
@font-face{font-family:B;font-weight:800;font-display:swap;src:url(/portfolio/bricolage.woff2) format('woff2')}
@font-face{font-family:I;font-weight:400 700;font-display:swap;src:url(/portfolio/instrument.woff2) format('woff2')}
@font-face{font-family:S;font-display:swap;src:url(/portfolio/signature.woff2) format('woff2')}
:root{--k:#111319;--b:#2747ff;--o:#ff5c22;--g:#eef1f8;--l:#e4e9ff;--m:#b9c5ff;--s:#565d70;--n:#c9cedb;--e:cubic-bezier(.16,1,.3,1)}
*{box-sizing:border-box;min-width:0}html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{margin:0;background:#0a0c16;color:var(--k);font:17px/1.5 I,system-ui,sans-serif;overflow-x:clip}
h1,h2,h3{font-family:B,'Arial Black',sans-serif;font-weight:800;letter-spacing:-.035em;margin:0;text-wrap:balance}p,ol,ul,dl,dd{margin:0;padding:0;list-style:none}a{color:inherit}button{font:inherit;cursor:pointer}
:focus-visible{outline:3px solid var(--o);outline-offset:3px;border-radius:8px}
header{color:#fff;position:relative;z-index:2}header div{width:min(1240px,100% - 40px);height:72px;margin:auto;display:flex;align-items:center;justify-content:space-between}header a{text-decoration:none;font-weight:600;font-size:15.5px;display:flex;gap:8px;align-items:center;min-height:44px}header b{font:800 21px B;letter-spacing:-.03em}
.bt{min-height:60px;border:0;border-radius:99px;background:var(--o);color:var(--k);font-weight:700;font-size:17.5px;padding:0 30px;display:inline-flex;gap:11px;align-items:center;justify-content:center;text-decoration:none;transition:background .25s,color .25s}.bt svg{width:20px}.bt:hover{background:var(--k);color:#fff}`

const CSS = `${BASE}
body{background:radial-gradient(900px 760px at 12% 340px,#2447f0 0,#1a31b4 32%,rgba(18,28,96,.55) 62%,transparent 82%) no-repeat #0a0c16}
main{width:min(1240px,100% - 40px);margin:auto;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,680px);gap:72px;padding:40px 0 96px;align-items:start}
.l{color:#fff;position:sticky;top:40px}.l h1{font-size:clamp(42px,5vw,72px);line-height:.98;letter-spacing:-.05em}.l>p{margin-top:22px;color:#dfe5fb;max-width:27em;font-size:18px}
.pas{margin-top:44px;display:grid}.pas li{display:grid;grid-template-columns:44px 1fr;gap:16px;align-items:center;min-height:72px;position:relative;font-weight:600;font-size:18px}.pas li+li::before{content:'';position:absolute;left:21px;top:-14px;width:2px;height:28px;background:rgba(255,255,255,.35)}.pas i{width:44px;height:44px;border-radius:44px;border:2px solid rgba(255,255,255,.55);display:grid;place-items:center;font:800 18px B;transition:.35s}.pas svg{display:none;width:22px}.pas .ok i{background:#fff;border-color:#fff;color:var(--b)}.pas .ok i span{display:none}.pas .ok svg{display:block}
.f{background:#fff;border-radius:28px;box-shadow:12px 12px 0 var(--b),0 50px 90px -40px rgba(0,0,0,.8);position:relative}
.hd{padding:34px 40px 28px;display:flex;justify-content:space-between;gap:24px;align-items:flex-start}.hd h2{font-size:clamp(30px,3.2vw,42px);line-height:1.02}.hd img{width:76px;height:76px;border-radius:76px;flex:none}
.en2{margin:0 40px;background:var(--l);border-radius:18px;padding:20px 24px;display:grid;grid-template-columns:1fr 1fr;gap:20px}.en2 small{display:block;color:var(--s);font-size:14.5px}.en2 b{font:800 21px/1.15 B;letter-spacing:-.02em;overflow-wrap:anywhere}.en2 span{display:block;font-size:15px}
.cl{padding:14px 40px 8px}.cl li{display:grid;grid-template-columns:52px 1fr;gap:20px;padding:20px 0;border-top:1px solid #e0e4ef;align-items:start}.cl li:first-child{border:0}.cl svg{width:52px;height:52px;background:var(--g);border-radius:15px;padding:12px;color:var(--b)}.cl li:nth-child(3) svg{background:var(--o);color:var(--k)}.cl h3{font-size:19.5px;letter-spacing:-.02em;line-height:1.2}.cl p{margin-top:4px;font-size:16px}
.id{padding:28px 40px;background:var(--g);display:grid;grid-template-columns:1fr 1fr;gap:16px}.id label:first-child{grid-column:1/-1}label{display:block;font-weight:700;font-size:15.5px}.id input{display:block;width:100%;height:54px;margin-top:7px;border:1.5px solid #8d95aa;border-radius:13px;padding:0 16px;font:500 17px I;color:var(--k);background:#fff}.id input:focus{border-color:var(--b);outline:3px solid var(--m);outline-offset:0}
.si{padding:30px 40px 38px}.sh{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap}.sh h3{font-size:25px}.md{display:none;background:var(--g);border-radius:99px;padding:4px}.js .md{display:flex}.md button{border:0;background:none;border-radius:99px;min-height:44px;padding:0 17px;font-weight:700;font-size:15.5px;color:var(--s)}.md [aria-pressed=true]{background:var(--k);color:#fff}
.zo{position:relative;margin-top:18px;--c:var(--o);background:linear-gradient(var(--c),var(--c)) 0 0/30px 4px,linear-gradient(var(--c),var(--c)) 0 0/4px 30px,linear-gradient(var(--c),var(--c)) 100% 0/30px 4px,linear-gradient(var(--c),var(--c)) 100% 0/4px 30px,linear-gradient(var(--c),var(--c)) 0 100%/30px 4px,linear-gradient(var(--c),var(--c)) 0 100%/4px 30px,linear-gradient(var(--c),var(--c)) 100% 100%/30px 4px,linear-gradient(var(--c),var(--c)) 100% 100%/4px 30px,#fafbff;background-repeat:no-repeat;transition:--c .3s}.zo.ok{--c:var(--b)}
.zo::after{content:'';position:absolute;left:32px;right:32px;bottom:50px;height:1.5px;background:var(--n);pointer-events:none}
.pad{display:none;width:100%;aspect-ratio:3/1;touch-action:none;cursor:crosshair}.dr .pad{display:block}.pad path,.tr path{fill:none;stroke:var(--k);stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}.dr .ty{display:none}
.ty{display:block;padding:0 32px;height:200px}.ty input{width:100%;height:150px;border:0;background:none;font:78px/1 S,'Segoe Script','Snell Roundhand',cursive;color:var(--k);text-align:center;outline:0;padding:34px 0 0}.ty input::placeholder{font:500 17px I;color:var(--s)}.ty:focus-within{outline:3px solid var(--m)}
.ai{position:absolute;left:32px;bottom:15px;font-size:14.5px;color:var(--s);pointer-events:none}.ef{display:none;position:absolute;right:20px;bottom:3px;border:0;background:none;font-weight:700;font-size:15px;min-height:44px;padding:0 12px;text-decoration:underline;text-underline-offset:4px;z-index:1}.dr .ok .ef{display:block}
.ck{display:flex;gap:13px;font-weight:500;font-size:16.5px;align-items:center;margin-top:24px;min-height:44px;cursor:pointer}.ck input{width:26px;height:26px;flex:none;margin:0;accent-color:var(--b)}
.si .bt{width:100%;margin-top:14px;min-height:64px}.er{background:var(--k);color:#fff;border-radius:16px;padding:16px 20px;margin:0 40px 22px;font-weight:600}
.pv{margin-top:20px;font-size:14px;line-height:1.5;color:var(--s)}.hp{position:absolute;left:-9999px}
.at{padding:44px 40px}.at p{margin:16px 0 28px}
@media(max-width:980px){main{grid-template-columns:minmax(0,1fr);gap:34px;padding:22px 0 60px}.l{position:static}.pas{grid-template-columns:repeat(3,1fr);margin-top:28px}.pas li{grid-template-columns:1fr;justify-items:start;gap:9px;min-height:0;font-size:15.5px;line-height:1.25;align-items:start}.pas li+li::before{left:-36px;right:auto;top:21px;width:28px;height:2px;left:auto;right:calc(100% + 8px);width:calc(100% - 62px)}}
@media(max-width:620px){header div{height:60px}header b{display:none}.l h1{font-size:clamp(42px,12.5vw,56px)}main{width:calc(100% - 24px)}.l{padding:0 8px}.f{border-radius:24px;box-shadow:6px 8px 0 var(--b)}.hd{padding:26px 20px 20px}.hd img{width:60px;height:60px}.en2{margin:0 12px;padding:16px;gap:14px}.en2 b{font-size:18px}.cl{padding:8px 20px 4px}.cl li{grid-template-columns:46px 1fr;gap:15px;padding:17px 0}.cl svg{width:46px;height:46px;padding:10px}.id{padding:24px 20px;grid-template-columns:minmax(0,1fr)}.si{padding:26px 14px 26px}.sh,.ck,.pv{padding-inline:6px}.pad{aspect-ratio:2/1}.ty{height:172px;padding:0 20px}.ty input{font-size:58px;height:130px}.er{margin:0 12px 18px}.zo::after{left:20px;right:20px}.ai{left:20px}.at{padding:32px 20px}}
@media(prefers-reduced-motion:no-preference){@keyframes mo{from{transform:translateY(46px);opacity:0}}.f{animation:mo .9s var(--e) .1s backwards}}`

const P = (d: string) => `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
const PICTOS = [
  P('M7 13h14v10H7zM10 13V9a4 4 0 0 1 8 0v4M14 17v2'),
  P('M12.500 20a7.500 7.500 0 1 0 0-15 7.500 7.500 0 0 0 0 15zM18 18l6 6M9.500 12.500l2 2 4-4'),
  P('M10 10h12v13H10zM18 10V5H6v13h4M4 24L24 4'),
  P('M5 23l1.500-5.500L18 6l4 4-11.500 11.500zM15.500 8.500l4 4M17 23h6'),
  P('M5 8h18v15H5zM5 13h18M10 5v5M18 5v5M11 18l2 2 4-4'),
]
const TITRES = ['Je garde ces informations pour moi', 'Je les lis pour étudier la candidature', 'Je ne copie pas, je ne diffuse pas', 'Je ne réutilise rien sans accord écrit', 'Mon engagement dure deux ans']
const FL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>'
const OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>'
const tete = (titre: string, css: string, retour: [string, string]) => `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>${titre}. Béranger Vivès</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#0a0c16"><style>${css}</style></head><body>
<header><div><a href="${retour[0]}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>${retour[1]}</a><b>Béranger Vivès</b></div></header>`

const JS = `(function(){var D=document,q=function(s){return D.querySelector(s)};D.documentElement.classList.add('js');
var f=q('form'),z=q('.zo'),s=q('.pad'),p=s.querySelector('path'),t=f.trace,y=f.signature,m=D.querySelectorAll('.md button'),pas=D.querySelectorAll('.pas li'),draw=true,on=false,L=[],len=0,ai=q('.ai'),base=t.value;if(base){len=999;p.setAttribute('d',base)}
function live(){if(q('#vn'))q('#vn').textContent=f.nom.value.trim()||'Votre nom';if(q('#ve'))q('#ve').textContent=f.entreprise.value.trim()||'Votre entreprise';
var id=f.nom.value.trim().indexOf(' ')>0&&f.email.checkValidity()&&f.email.value&&f.entreprise.value.trim(),ok=draw?len>110:y.value.trim().length>3;z.classList.toggle('ok',!!ok);if(pas[0]){pas[1].classList.toggle('ok',!!id);pas[2].classList.toggle('ok',!!(ok&&f.accord.checked))}}
function mode(d){draw=d;f.classList.toggle('dr',d);y.required=!d;m[0].setAttribute('aria-pressed',d);m[1].setAttribute('aria-pressed',!d);ai.textContent=d?(matchMedia('(pointer:coarse)').matches?'Signez ici, au doigt':'Signez ici, à la souris'):'Votre prénom et votre nom';live()}
function pt(e){var r=s.getBoundingClientRect();return[Math.round((e.clientX-r.left)*600/r.width),Math.round((e.clientY-r.top)*(600*r.height/r.width)/r.height)]}
function path(){return base+L.map(function(a){if(a.length<2)return'M'+a[0].join(' ')+'L'+(a[0][0]+1)+' '+a[0][1];var o='M'+a[0].join(' ');for(var i=1;i<a.length-1;i++)o+='Q'+a[i].join(' ')+' '+Math.round((a[i][0]+a[i+1][0])/2)+' '+Math.round((a[i][1]+a[i+1][1])/2);return o+'L'+a[a.length-1].join(' ')}).join('')}
function size(){var r=s.getBoundingClientRect();if(r.width)s.setAttribute('viewBox','0 0 600 '+Math.round(600*r.height/r.width))}
s.addEventListener('pointerdown',function(e){if(e.button)return;e.preventDefault();size();on=true;s.setPointerCapture(e.pointerId);L.push([pt(e)]);p.setAttribute('d',path())});
s.addEventListener('pointermove',function(e){if(!on)return;(e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e]).forEach(function(c){var a=L[L.length-1],b=pt(c),d=Math.hypot(b[0]-a[a.length-1][0],b[1]-a[a.length-1][1]);if(d>3){a.push(b);len+=d}});p.setAttribute('d',path())});
function fin(){if(on){on=false;f.main.value='oui';t.value=path();live()}}s.addEventListener('pointerup',fin);s.addEventListener('pointercancel',fin);
q('.ef').addEventListener('click',function(){L=[];len=0;base='';t.value='';p.setAttribute('d','');live()});
m[0].addEventListener('click',function(){mode(true)});m[1].addEventListener('click',function(){mode(false);y.focus()});f.addEventListener('input',function(){f.main.value='oui';live()});size();var er=q('.er');if(er)er.scrollIntoView({block:'center'});
f.addEventListener('submit',function(e){if(draw&&len<=110){e.preventDefault();ai.textContent='Il manque votre signature ici.';z.scrollIntoView({block:'center'});return}if(!draw)t.value='';else y.value='';var b=q('.si .bt');b.firstChild.textContent='Enregistrement de votre signature ';});
var bt=q('.si .bt').firstChild,lib=bt.textContent;if(pas[0])new IntersectionObserver(function(e){if(e[0].isIntersecting)pas[0].classList.add('ok')},{threshold:.6}).observe(q('.cl li:last-child'));addEventListener('pageshow',function(){bt.textContent=lib});mode(!y.value)})()`

const zoneSignature = (sig?: string) => `<div class="si"><div class="sh"><h3>Votre signature</h3><div class="md" role="group" aria-label="Façon de signer"><button type="button" aria-pressed="true">Dessiner</button><button type="button" aria-pressed="false">Écrire</button></div></div>
<div class="zo"><svg class="pad" viewBox="0 0 600 200" role="img" aria-label="Zone de signature. Vous pouvez aussi choisir Écrire."><path/></svg><label class="ty"><input type="text" name="signature" autocomplete="off" maxlength="90" required aria-label="Signature : recopiez votre prénom et votre nom" placeholder="Recopiez votre prénom et votre nom" value="${esc(sig)}"></label><span class="ai">Votre prénom et votre nom</span><button type="button" class="ef">Effacer</button></div>`

// Présentation animée du projet, au-dessus de l'engagement.
const OUTILS: [string, string, string][] = [
  ['Systèmes', 'M5 6h18v16H5zM5 14h18M12 6v8M17 14v8', '1 554 systèmes en direct'],
  ['Calcul', 'M8 4h12v20H8zM11 8h6M11.500 13h.1M16.500 13h.1M11.500 17h.1M16.500 17h.1M11.500 20.500h5', 'Quantités officielles'],
  ['Points de vente', 'M14 24s8-7.500 8-13a8 8 0 0 0-16 0c0 5.500 8 13 8 13zM14 13.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', 'Classés par distance'],
]
const fils = (c: 'a' | 'b') => {
  const Y = [50, 150, 250], X = [50, 150, 250]
  const g = (vb: string, k: string, d: string[]) => `<svg class="fi ${k} f${c}" viewBox="${vb}" preserveAspectRatio="none" aria-hidden="true">${d.map(x => `<path pathLength="1" d="${x}"/>`).join('')}</svg>`
  return g('0 0 100 300', 'pc', Y.map(y => (c === 'a' ? `M0 150C55 150 45 ${y} 100 ${y}` : `M0 ${y}C55 ${y} 45 150 100 150`))) +
    g('0 0 300 60', 'mo', X.map(x => (c === 'a' ? `M150 0C150 34 ${x} 26 ${x} 60` : `M${x} 0C${x} 34 150 26 150 60`)))
}
const V = (d: string) => `<svg viewBox="0 0 200 110" aria-hidden="true">${d}</svg>`
const CONTENU: [string, string, string, string][] = [
  ['8', 'écrans réels', 'Du QR code à la réponse', V([14, 62, 110, 158].map((x, i) => `<rect x="${x}" y="${i % 2 ? 26 : 10}" width="38" height="78" rx="8" fill="#fff"/><rect x="${x + 6}" y="${i % 2 ? 36 : 20}" width="26" height="${i % 2 ? 20 : 30}" rx="4" fill="${i === 2 ? '#ff5c22' : '#b9c5ff'}"/><path d="M${x + 6} ${i % 2 ? 66 : 60}h24m-24 9h16" stroke="#111319" stroke-width="3" stroke-linecap="round"/>`).join(''))],
  ['5', 'échanges mot pour mot', 'De l’artisan à l’architecte', V('<path d="M12 14h112a12 12 0 0 1 12 12v14a12 12 0 0 1-12 12H30L12 64z" fill="#111319"/><path d="M28 28h84M28 39h52" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M188 58H76a12 12 0 0 0-12 12v14a12 12 0 0 0 12 12h94l18 10z" fill="#fff"/><path d="M82 72h84M82 83h60" stroke="#2747ff" stroke-width="4" stroke-linecap="round"/>')],
  ['10', 'calculs détaillés', 'Système et quantités', V('<path d="M12 98h176" stroke="#111319" stroke-width="3"/>' + [30, 52, 40, 70, 58, 84].map((h, i) => `<rect class="ba" x="${18 + i * 29}" y="${97 - h}" width="19" height="${h}" rx="4" fill="${i === 5 ? '#ff5c22' : '#2747ff'}"/>`).join(''))],
  ['9', 'étapes datées', 'De l’idée au relais humain', V('<path class="tr2" pathLength="1" d="M12 84C40 84 36 30 66 30s26 52 56 52 30-58 66-58" fill="none" stroke="#111319" stroke-width="4" stroke-linecap="round"/><circle cx="12" cy="84" r="8" fill="#fff"/><circle cx="66" cy="30" r="8" fill="#fff"/><circle cx="122" cy="82" r="8" fill="#fff"/><circle cx="188" cy="24" r="10" fill="#2747ff"/>')],
  ['6', 'assistants comparés', 'Accès, essais et limites', V([0, 1, 2, 3, 4, 5].map(i => `<rect x="${14 + (i % 3) * 60}" y="${10 + (i > 2 ? 50 : 0)}" width="50" height="40" rx="11" fill="${i < 3 ? '#fff' : 'rgba(255,255,255,.32)'}"/>${i < 3 ? `<path d="M${30 + i * 60} 30l6 6 12-13" fill="none" stroke="#2747ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}`).join(''))],
  ['5', 'limites expliquées', 'Avec la solution prévue', V('<path d="M20 60h62" stroke="#111319" stroke-width="7" stroke-linecap="round"/><path d="M118 60h62" stroke="#2747ff" stroke-width="7" stroke-linecap="round"/><path class="tr2" pathLength="1" d="M82 60C88 18 112 18 118 60" fill="none" stroke="#ff5c22" stroke-width="7" stroke-linecap="round"/><circle cx="20" cy="60" r="10" fill="#111319"/><circle cx="180" cy="60" r="10" fill="#2747ff"/>')],
]
const CSSP = `
html{scroll-padding-top:20px}.wr{width:min(1240px,100% - 40px);margin:auto}
body{background:#0a0c16}header{background:var(--b)}.pr{background:var(--b);color:#fff;padding:26px 0 54px}
.ti{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:50px;align-items:end}.ti h1{font-size:clamp(46px,6.1vw,92px);line-height:.93;letter-spacing:-.055em}.ti p{font-size:19px;padding-bottom:6px}
.sc{margin-top:54px;display:grid;grid-template-columns:minmax(0,1.15fr) 110px 250px 110px minmax(0,1fr);align-items:center}
.qu{background:var(--k);border-radius:30px 30px 30px 8px;padding:30px 32px}.qu small,.re small{font-size:15px;color:var(--m)}.qu p{font:800 clamp(24px,2.3vw,33px)/1.12 B;letter-spacing:-.035em;margin-top:12px}.qu span{display:block;padding:.04em 0 .1em}
.fi{height:300px;width:100%;overflow:visible}.fi path{fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;vector-effect:non-scaling-stroke}.mo{display:none}
.ou{display:grid;grid-template-rows:repeat(3,92px);gap:8px;height:300px;align-content:space-between}.ou li{background:#fff;color:var(--k);border-radius:20px;display:grid;grid-template-columns:54px 1fr;column-gap:14px;align-content:center;padding:0 16px;transition:background .5s,color .5s}.ou svg{width:54px;height:54px;border-radius:15px;padding:12px;background:var(--o);grid-row:span 2}.ou b{font-size:18px;line-height:1.2;align-self:end}.ou small{font-size:14px;line-height:1.25;color:var(--s)}
.re{background:#fff;color:var(--k);border-radius:30px;padding:28px 30px;box-shadow:16px 16px 0 var(--o)}.re>b{display:block;font:800 29px/1.1 B;letter-spacing:-.04em;margin-top:16px}.re small{color:var(--s)}.re dl{margin-top:14px}.re dl div{display:flex;justify-content:space-between;border-top:1px solid #dfe3ee;padding:9px 0;font-size:17px}.re dd{font-weight:700}
.et{margin-top:46px}.et ol{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}.et button{width:100%;text-align:left;border:0;background:none;color:#fff;padding:0 0 10px;font-weight:700;font-size:18px;min-height:52px}.et i{display:block;height:5px;border-radius:5px;background:rgba(255,255,255,.35);margin-bottom:13px;overflow:hidden}.et s{display:block;height:100%;background:#fff;border-radius:5px;transform-origin:0 0}
.an .qu span{clip-path:inset(0 100% 0 0)}.an .fi path{stroke-dasharray:1 1.02;stroke-dashoffset:1.01;opacity:0}.an .ou li{transform:scale(.9);opacity:.32}.an .re{transform:translateX(34px) rotate(1.5deg);opacity:0}.an .re dl div{opacity:0;transform:translateY(12px)}
.an[data-s] .qu span,.an .fi path,.an .ou li,.an .re,.an .re dl div{transition:all .7s cubic-bezier(.3,.7,.2,1)}
.an:not([data-s='0']) .qu span{clip-path:inset(0 0 0 0);transition-duration:.62s;transition-timing-function:linear}.an:not([data-s='0']) .qu span:nth-child(2){transition-delay:.62s}.an:not([data-s='0']) .qu span:nth-child(3){transition-delay:1.2s}
.an:is([data-s='2'],[data-s='3']) .fa path{stroke-dashoffset:0;opacity:1}.an:is([data-s='2'],[data-s='3']) .ou li{transform:none;opacity:1;transition-delay:.45s;transition-timing-function:cubic-bezier(.3,1.7,.5,1)}.an:is([data-s='2'],[data-s='3']) .ou li:nth-child(2){transition-delay:.62s}.an:is([data-s='2'],[data-s='3']) .ou li:nth-child(3){transition-delay:.8s}
.an[data-s='3'] .fb path{stroke-dashoffset:0;opacity:1}.an[data-s='3'] .re{transform:none;opacity:1;transition-delay:.45s}.an[data-s='3'] .re dl div{opacity:1;transform:none;transition-delay:.85s}.an[data-s='3'] .re dl div:nth-child(2){transition-delay:1s}.an[data-s='3'] .re dl div:nth-child(3){transition-delay:1.15s}
.an[data-s='0'] *{transition:none!important}
.co{color:#fff;padding:84px 0 40px}.co h2{font-size:clamp(38px,4.8vw,68px);line-height:.98;letter-spacing:-.05em}.co ul{margin-top:40px;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:16px}.co li{grid-column:span 2;border-radius:28px;padding:26px;display:flex;flex-direction:column;justify-content:space-between;gap:26px;min-height:330px;background:var(--b)}.co li:nth-child(1),.co li:nth-child(6){background:#fff;color:var(--k)}.co li:nth-child(1),.co li:nth-child(4){grid-column:span 2}.co li:nth-child(3){background:var(--m);color:var(--k)}.co li:nth-child(4){background:var(--o);color:var(--k)}.co li:nth-child(2),.co li:nth-child(5){background:var(--b)}.co li:nth-child(1){background:var(--o);color:var(--k)}.co li:nth-child(4){background:var(--m)}.co li:nth-child(3){background:#fff}.co li>svg{width:100%;height:auto}.co b{font:800 84px/.8 B;letter-spacing:-.06em}.co h3{font-size:24px;line-height:1.1;margin-top:14px}.co li p{font-size:16.5px;margin-top:4px}
main{background:radial-gradient(900px 760px at 8% 340px,#2447f0 0,#1a31b4 32%,rgba(18,28,96,.55) 62%,transparent 82%) no-repeat;width:100%;padding-inline:max(20px,calc((100vw - 1240px)/2));padding-top:80px}.h1{font-size:clamp(42px,5vw,72px);line-height:.98;letter-spacing:-.05em}
.go{position:fixed;z-index:9;top:12px;right:max(20px,calc((100vw - 1240px)/2));background:var(--o);color:var(--k);border-radius:99px;min-height:48px;padding:0 22px;font-weight:700;text-decoration:none;display:inline-flex;gap:9px;align-items:center;transition:translate .35s,background .2s}.go:hover{background:#fff}.go svg{width:19px}.go.no{translate:0 -90px}header b{display:none}
@media(max-width:980px){.ti{grid-template-columns:minmax(0,1fr);gap:18px}.sc{grid-template-columns:minmax(0,1fr);max-width:600px;margin-inline:auto;margin-top:34px}.pc{display:none}.mo{display:block;height:58px}.ou{grid-template-rows:none;grid-template-columns:repeat(3,minmax(0,1fr));height:auto;gap:10px}.ou li{grid-template-columns:minmax(0,1fr);justify-items:center;text-align:center;padding:14px 6px;row-gap:7px;align-content:start}.ou svg{grid-row:auto;width:46px;height:46px;padding:10px}.ou small{display:none}.ou b{font-size:15.5px;align-self:start}.co ul{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:620px){.wr{width:calc(100% - 32px)}.pr{padding:8px 0 34px}.ti h1{font-size:clamp(43px,12.3vw,58px)}.ti p{font-size:17px}.sc{margin-top:26px}.qu{padding:20px 22px;border-radius:24px 24px 24px 7px}.qu p{font-size:23px;margin-top:6px}.mo{height:44px}.re{padding:20px 22px;border-radius:24px;box-shadow:8px 8px 0 var(--o)}.re>b{font-size:25px;margin-top:10px}.re dl{margin-top:8px}.re dl div{padding:7px 0;font-size:16.5px}.et{margin-top:28px}.et ol{gap:10px}.et button{font-size:14.500px;line-height:1.22;display:block}.et i{margin-bottom:9px}
.co{padding:56px 0 20px}.co ul{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin:26px -16px 0;padding:0 16px 14px;gap:12px;scrollbar-width:none}.co li{flex:0 0 76%;scroll-snap-align:center;min-height:350px;padding:22px}.co b{font-size:92px}
main{padding-inline:12px;padding-top:56px}.go{top:auto;bottom:max(14px,env(safe-area-inset-bottom));left:16px;right:16px;justify-content:center;min-height:58px;font-size:17px;box-shadow:0 12px 30px rgba(0,0,0,.45)}.go.no{translate:0 110px}}
@media(prefers-reduced-motion:no-preference){@supports(animation-timeline:view()){@keyframes ca{from{transform:translateY(70px) rotate(2deg)}}@media(min-width:621px){.co li{animation:ca linear backwards;animation-timeline:view();animation-range:entry 0% entry 90%}}@keyframes gb{from{transform:scaleY(.08)}}.ba{transform-box:fill-box;transform-origin:50% 100%;animation:gb linear backwards;animation-timeline:view();animation-range:entry 30% cover 42%}@keyframes gt{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}.tr2{stroke-dasharray:1 1.02;animation:gt linear backwards;animation-timeline:view();animation-range:entry 30% cover 45%}}}`
const JSP = `(function(){var D=document,s=D.querySelector('.sc'),B=[].slice.call(D.querySelectorAll('.et button')),G=D.querySelector('.go'),T=[],R=matchMedia('(prefers-reduced-motion:reduce)').matches,Du=[2300,1900,1900];
new IntersectionObserver(function(e){G.classList.toggle('no',e[0].isIntersecting||e[0].boundingClientRect.top<0)},{rootMargin:'0px 0px -25% 0px'}).observe(D.querySelector('.f'));
function bar(n,ms){B.forEach(function(b,i){var x=b.querySelector('s');x.getAnimations().forEach(function(a){a.cancel()});x.style.transform='scaleX('+(i<n?1:0)+')';if(i===n&&ms)x.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:ms,fill:'forwards'})})}
function play(k){T.forEach(clearTimeout);T=[];s.dataset.s=k-1;void s.offsetWidth;var t=60;for(var i=k;i<4;i++)(function(i,t){T.push(setTimeout(function(){s.dataset.s=i;bar(i-1,Du[i-1])},t))})(i,t),t+=Du[i-1]}
if(R)return;s.classList.add('an');s.dataset.s=0;B.forEach(function(b){b.addEventListener('click',function(){play(+b.dataset.n)})});bar(0,0);
var o=new IntersectionObserver(function(e){if(e[0].isIntersecting){o.disconnect();setTimeout(function(){play(1)},350)}},{threshold:.2});o.observe(s)})()`

export function pageSignature(c: Champs): string {
  const v = (k: keyof Champs) => `value="${esc(c[k])}"`
  const bloc = c.attente
    ? `<div class="f at" role="status"><h2 style="font-size:36px;line-height:1.05">Merci, votre demande est transmise.</h2><p>Pour votre entreprise, j’ouvre l’accès moi-même. Je vous réponds par email.</p><a class="bt" href="/portfolio">Revenir au portfolio</a></div>`
    : `<form class="f" method="post" action="/portfolio/dossier"><div class="hd"><h2>Engagement de confidentialité</h2><img src="/portfolio/portrait-rond.jpg" alt="Béranger Vivès" width="76" height="76"></div>
${c.erreur ? `<p class="er" role="alert">${esc(c.erreur)}</p>` : ''}
<div class="en2"><p><small>Auteur du dossier</small><b>Béranger Vivès</b><span>Marketing digital</span></p><p><small>Lecteur</small><b id="vn">${esc(c.nom || 'Votre nom')}</b><span id="ve">${esc(c.entreprise || 'Votre entreprise')}</span></p></div>
<ol class="cl">${ENGAGEMENT.map((t, i) => `<li>${PICTOS[i]}<div><h3>${TITRES[i]}</h3><p>${esc(t)}</p></div></li>`).join('')}</ol>
<div class="id"><label>Prénom et nom<input type="text" name="nom" autocomplete="name" required maxlength="90" ${v('nom')}></label>
<label>Email professionnel<input type="email" name="email" autocomplete="email" inputmode="email" required maxlength="160" ${v('email')}></label>
<label>Entreprise<input type="text" name="entreprise" autocomplete="organization" required maxlength="90" ${v('entreprise')}></label></div>
<input type="hidden" name="trace" value="${esc(c.trace)}"><input type="hidden" name="main">
${zoneSignature(c.signature)}
<label class="ck"><input type="checkbox" name="accord" value="oui" required><span>J’ai lu cet engagement et je l’accepte.</span></label>
<button class="bt" type="submit">Signer et ouvrir le dossier ${FL}</button>
<p class="pv">Béranger Vivès conserve pendant deux ans votre nom, votre email, votre entreprise, votre signature, le texte signé et les dates d’ouverture du dossier. Cela sert à prouver l’engagement et à suivre l’accès. Il peut vous recontacter au sujet de sa candidature. Pour consulter, corriger, supprimer ces données ou vous y opposer : <a href="mailto:berangervives@gmail.com">berangervives@gmail.com</a>. Vous pouvez aussi saisir la CNIL.</p></div></form>`
  if (c.attente) return `${tete('Demande transmise', CSS, ['/portfolio/connecteur-ia', 'Le connecteur IA'])}<main><div class="l"><h1>Je vous réponds moi-même</h1></div>${bloc}</main></body></html>`
  return `${tete('Accès au dossier du connecteur IA', CSS + CSSP, ['/portfolio/connecteur-ia', 'Le connecteur IA'])}
<a class="go" href="#signer">Signer et ouvrir ${FL}</a>
<section class="pr"><div class="wr"><div class="ti"><h1>Le client pose sa question. Siniat répond.</h1><p>J’ai relié les outils officiels de Siniat aux assistants IA que les artisans utilisent déjà. Conçu puis essayé en deux jours.</p></div>
<div class="sc" data-s="3" role="img" aria-label="Un client demande une cloison coupe-feu une heure de 5 mètres sur 3. Trois outils officiels répondent. Il reçoit le système D98/62 S et les quantités.">
<div class="qu"><small>Dans son assistant IA</small><p><span>J’ai une cloison de 5 m sur 3 m à monter,</span><span>coupe-feu une heure.</span><span>Il me faut quoi ?</span></p></div>
${fils('a')}<ul class="ou">${OUTILS.map(([t, d, n]) => `<li>${P(d)}<b>${t}</b><small>${n}</small></li>`).join('')}</ul>${fils('b')}
<div class="re"><img src="/portfolio/siniat.svg" alt="" width="92" height="30"><b>Cloison D98/62 S</b><small>Coupe-feu une heure</small><dl>${[['Plaques', '31,50 m²'], ['Montants', '22,05 m'], ['Vis', '408']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></div>
<div class="et"><ol>${['Il demande avec ses mots', 'Les outils officiels calculent', 'Il repart avec sa liste'].map((t, n) => `<li><button type="button" data-n="${n + 1}"><i><s></s></i>${t}</button></li>`).join('')}</ol></div></div></section>
<section class="co"><div class="wr"><h2>Ce que le dossier vous ouvre</h2><ul tabindex="0" aria-label="Contenu du dossier">${CONTENU.map(([n, t, d, v]) => `<li>${v}<div><b>${n}</b><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ul></div></section>
<main id="signer"><div class="l"><h2 class="h1">Signez, le dossier s’ouvre</h2><p>Un engagement simple, en une minute. Vous recevez ensuite l’accès pendant sept jours.</p><ol class="pas">${['Lire l’engagement', 'Vérifier vos informations', 'Signer'].map((t, i) => `<li><i><span>${i + 1}</span>${OK}</i>${t}</li>`).join('')}</ol></div>${bloc}</main><script>${JS};${JSP}</script></body></html>`
}

const CSS2 = `${BASE}
body{background:var(--b);min-height:100vh}main{width:min(1040px,100% - 40px);margin:auto;padding:44px 0 90px;color:#fff}
.t{display:flex;justify-content:space-between;align-items:flex-end;gap:30px;flex-wrap:wrap}.t h1{font-size:clamp(56px,9vw,124px);line-height:.88;letter-spacing:-.06em}.t p{margin-top:18px;font-size:19px}.t .bt{background:var(--o)}
.c{margin-top:44px;background:#fff;color:var(--k);border-radius:28px;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)}
.c>div,.c>dl{padding:36px 38px}.c h2{font-size:27px}.sg{margin-top:20px;border-bottom:2px solid var(--k);height:200px;display:grid;place-items:center}.sg svg{width:100%;height:190px}.tr path{fill:none;stroke:var(--k);stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}.sg span{font:clamp(54px,8vw,92px)/1.1 S,cursive;white-space:nowrap;max-width:100%;overflow:hidden}.sg+p{margin-top:12px;font-weight:700}.sg+p span{display:block;font-weight:400}
.d{background:var(--l)}.d div{padding:13px 0;border-top:1px solid #c5cffb}.d div:first-of-type{border:0;padding-top:0}.d dt{color:var(--s);font-size:14.5px}.d dd{font-weight:600;overflow-wrap:anywhere}.d .x{font-size:13.5px;font-weight:500}
.tx{grid-column:1/-1;border-top:1px solid #e0e4ef;padding-top:26px!important}.tx ol{columns:2;column-gap:38px;font-size:14.500px;counter-reset:a}.tx li{break-inside:avoid;padding:0 0 12px 24px;position:relative;counter-increment:a}.tx li::before{content:counter(a);position:absolute;left:0;font:800 16px/1.35 B;color:var(--b)}
.im{margin-top:22px;border:0;background:none;color:#fff;font-weight:700;text-decoration:underline;text-underline-offset:5px;min-height:44px;padding:0}
@media(max-width:760px){header b{display:none}main{width:calc(100% - 24px);padding-top:20px}.t .bt{width:100%}.c{grid-template-columns:minmax(0,1fr);margin-top:28px}.c>div,.c>dl{padding:26px 20px}.tx ol{columns:1}.sg{height:160px}.sg svg{height:150px}}
@media(prefers-reduced-motion:no-preference){@keyframes tr{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes mo{from{transform:translateY(40px);opacity:0}}@keyframes cl{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}.tr path{stroke-dasharray:1;animation:tr 1.5s cubic-bezier(.6,0,.3,1) .5s backwards}.sg span{animation:cl 1.2s cubic-bezier(.6,0,.3,1) .5s backwards}.c{animation:mo .8s var(--e) backwards}}
@media print{body{background:#fff}header,.bt,.im{display:none!important}main{padding:0;color:#111;width:100%}.t h1{font-size:44px;color:#111}.c{border:1px solid #bbb;margin-top:20px}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}`

export function pageCertificat(p: Preuve): string {
  const d = new Date(p.date)
  const nb = p.trace?.match(/^M/) ? p.trace : ''
  const h = Math.max(200, ...[...nb.matchAll(/(\d+) (\d+)/g)].map(m => +m[2] + 10))
  return `${tete('Engagement signé', CSS2, ['/portfolio/connecteur-ia', 'Le connecteur IA'])}
<main><div class="t"><div><h1>C’est signé.</h1><p>Merci ${esc(p.nom.split(' ')[0])}. Le dossier vous est ouvert pendant sept jours.</p></div><a class="bt" href="/portfolio/dossier">Ouvrir le dossier ${FL}</a></div>
<section class="c"><div><h2>Engagement de confidentialité</h2><div class="sg">${nb ? `<svg class="tr" viewBox="0 0 600 ${h}" role="img" aria-label="Signature de ${esc(p.nom)}"><path pathLength="1" d="${esc(nb)}"/></svg>` : `<span>${esc(p.signature || p.nom)}</span>`}</div><p>${esc(p.nom)}<span>${esc(p.entreprise)}</span></p></div>
<dl class="d"><div><dt>Signé le</dt><dd>${jour(d)} à ${heure(d)}</dd></div><div><dt>Email</dt><dd>${esc(p.email)}</dd></div><div><dt>Auteur du dossier</dt><dd>Béranger Vivès</dd></div><div><dt>Référence</dt><dd class="x">${esc(p.id)}</dd></div><div><dt>Empreinte du texte signé</dt><dd class="x">${esc(p.empreinte)}</dd></div></dl>
<div class="tx"><ol>${p.texte.map(t => `<li>${esc(t)}</li>`).join('')}</ol></div></section>
<button class="im" type="button" onclick="print()">Garder un exemplaire</button></main></body></html>`
}

// ── Entrée du portfolio : signature courte ──
const CSS3 = `${CSS}
body{background:radial-gradient(1000px 820px at 24% 60%,#2f52ff 0,#1d36c4 34%,rgba(18,28,96,.6) 62%,transparent 84%) no-repeat #0a0c16;min-height:100vh}
main{grid-template-columns:minmax(0,1fr) minmax(0,520px);gap:56px;padding:0 0 60px;min-height:calc(100vh - 72px);align-items:center}
.w{color:#fff;position:relative;align-self:center}.w img{width:min(430px,80%);height:auto;display:block;margin:0 0 -128px 12%;-webkit-mask:linear-gradient(#000 58%,transparent 88%);mask:linear-gradient(#000 58%,transparent 88%)}.w div{position:relative}
.w h1{font-size:clamp(64px,8.2vw,128px);line-height:.84;letter-spacing:-.06em}.w p{margin-top:20px;font:800 24px/1.15 B;letter-spacing:-.02em}.w p+p{font:500 17px/1.45 I;letter-spacing:0;margin-top:10px;color:#dfe5fb;max-width:27em}
.ct{display:flex;gap:10px;flex-wrap:wrap;margin-top:22px}.ct a{min-height:48px;border-radius:99px;border:1.5px solid rgba(255,255,255,.55);padding:0 19px;display:inline-flex;align-items:center;gap:9px;text-decoration:none;font-weight:600;font-size:16px}.ct a:hover{background:#fff;color:var(--k)}.ct svg{width:19px;height:19px}
.f .hd{padding:32px 32px 14px;display:block}.hd p{margin-top:10px;font-size:17px;color:var(--s)}.id{background:none;padding:12px 32px 0;gap:13px}.si{padding:22px 32px 30px}.sh h3{font-size:20px}.md button{min-height:44px;padding:0 14px;font-size:15px}.zo{margin-top:12px}.pad{aspect-ratio:2.9/1}.zo::after{bottom:42px}.ai{bottom:10px}.ef{bottom:-1px}.ty{height:158px}.ty input{height:124px;font-size:62px}
.eg{margin-top:18px;font-size:15.5px;line-height:1.45}.er{margin:8px 32px 6px}details{margin-top:16px;font-size:14.500px;color:var(--s);line-height:1.5}summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:600;text-decoration:underline;text-underline-offset:4px}
@media(max-width:980px){main{grid-template-columns:minmax(0,1fr);gap:0;padding-bottom:50px}.w{max-width:680px;padding-bottom:34px}.w img{width:300px;margin:0 0 -110px auto}}
@media(max-width:620px){header{display:none}main{width:calc(100% - 24px)}.w{padding:20px 8px 24px;display:block;min-height:0}.w img{position:absolute;right:-6px;top:0;width:176px;margin:0}.w h1{font-size:clamp(54px,16.5vw,72px);padding-top:112px;position:relative}.w p{font-size:21px;margin-top:14px;position:relative}.w p+p{font-size:16.5px}.ct{margin-top:16px}.f .hd{padding:24px 18px 8px}.hd h2{font-size:29px}.id{padding:10px 18px 0;grid-template-columns:minmax(0,1fr)}.si{padding:20px 12px 22px}.pad{aspect-ratio:2.4/1}.eg,details{padding-inline:6px}.er{margin:8px 14px}}
@media(prefers-reduced-motion:no-preference){@keyframes nm{from{transform:translateY(105%)}}.w h1 span{display:block;overflow:clip;overflow-clip-margin:.18em}.w h1 i{display:block;font-style:normal;animation:nm .95s var(--e) .1s backwards}.w h1 span+span i{animation-delay:.2s}@keyframes ph{from{transform:translateY(34px) scale(.97)}}.w img{animation:ph 1.2s var(--e) backwards}}`

const MAIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.500h18v12H3zM3.500 7l8.500 6.500L20.500 7"/></svg>'
const LI = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm2 6v7h2.500v-7zm1.250-3.900a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800zM10.300 10v7h2.500v-3.700c0-1 .5-1.500 1.300-1.500s1.200.6 1.200 1.500V17h2.500v-4.100c0-2-1.100-3.100-2.700-3.100-1 0-1.800.5-2.300 1.200V10z"/></svg>'

export function pageEntree(c: Champs): string {
  const v = (k: keyof Champs) => `value="${esc(c[k])}"`
  const bloc = c.attente
    ? `<div class="f at" role="status"><h2 style="font-size:36px;line-height:1.05">Merci, votre demande est transmise.</h2><p>Pour votre entreprise, j’ouvre l’accès moi-même. Je vous réponds par email.</p></div>`
    : `<form class="f" method="post" action="/portfolio"><div class="hd"><h2>Signez pour entrer</h2><p>Mes projets contiennent des résultats d’entreprises. Une signature suffit, l’accès dure 30 jours.</p></div>
${c.erreur ? `<p class="er" role="alert">${esc(c.erreur)}</p>` : ''}
<div class="id"><label>Prénom et nom<input type="text" name="nom" autocomplete="name" required maxlength="90" ${v('nom')}></label>
<label>Email<input type="email" name="email" autocomplete="email" inputmode="email" required maxlength="160" ${v('email')}></label>
<label>Entreprise<input type="text" name="entreprise" autocomplete="organization" required maxlength="90" ${v('entreprise')}></label></div>
<input type="hidden" name="trace" value="${esc(c.trace)}"><input type="hidden" name="main">
${zoneSignature(c.signature)}
<p class="eg">${esc(ENGAGEMENT_ENTREE[0])}</p>
<button class="bt" type="submit">Signer et entrer ${FL}</button>
<details><summary>Que deviennent mes informations ?</summary>Béranger Vivès conserve pendant deux ans votre nom, votre email, votre entreprise, votre signature et les pages ouvertes avec leur date. Cela sert à prouver l’engagement et à suivre l’accès. Il peut vous recontacter au sujet de sa candidature. Si vous venez d’un lien de sa candidature, il sait aussi pour quelle entreprise ce lien a été créé, où il se trouvait (lettre, email, CV) et l’heure de la visite, même sans signature. Votre adresse IP et votre appareil ne sont pas enregistrés avec cette visite. Pour consulter, corriger, supprimer ces données ou vous y opposer : <a href="mailto:berangervives@gmail.com">berangervives@gmail.com</a>. Vous pouvez aussi saisir la CNIL.</details></div></form>`
  return `${tete('Portfolio', CSS3, ['https://vivesmedia.com', 'vivesmedia.com']).replace('<b>Béranger Vivès</b>', '')}
<main><div class="w"><img src="/portfolio/portrait.webp" alt="Portrait de Béranger Vivès"><div><h1><span><i>Béranger</i></span><span><i>Vivès</i></span></h1><p>Chargé de marketing digital</p><p>Référencement, emailing, données et automatisation. Disponible en CDI dès mars 2027.</p><div class="ct"><a href="mailto:berangervives@gmail.com">${MAIL}M’écrire</a><a href="https://www.linkedin.com/in/b%C3%A9ranger-viv%C3%A8s-3397b61aa">${LI}LinkedIn</a></div></div></div>${bloc}</main>${c.attente ? '' : `<script>${JS}</script>`}</body></html>`
}

// ── Message direct, depuis le portfolio ou le dossier ──
const CSS4 = `${BASE}
body{background:var(--o);min-height:100vh}header{color:var(--k)}main{width:min(1240px,100% - 40px);margin:auto;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,600px);gap:70px;padding:44px 0 90px;align-items:start}
h1{font-size:clamp(54px,7.4vw,108px);line-height:.88;letter-spacing:-.06em}.l p{margin-top:24px;font-size:19px;max-width:24em}
form,.ok{background:#fff;border-radius:28px;padding:36px;box-shadow:0 40px 80px -40px rgba(80,20,0,.6)}.ok h2{font-size:38px;line-height:1.02}.ok p{margin:14px 0 26px}
fieldset{border:0;padding:0;margin:0 0 24px}legend{font:800 23px B;letter-spacing:-.03em;padding:0;margin-bottom:14px}.ch{display:grid;gap:9px}.ch label{display:flex;gap:13px;align-items:center;min-height:56px;padding:0 18px;border-radius:15px;background:var(--g);font-weight:600;cursor:pointer}.ch input{width:22px;height:22px;margin:0;accent-color:var(--b)}.ch label:has(:checked){background:var(--b);color:#fff}.ch label:has(:checked) input{accent-color:#fff}
.m{display:block;font-weight:700}.m textarea{display:block;width:100%;min-height:150px;margin:8px 0 18px;border:1.5px solid #8d95aa;border-radius:15px;padding:15px 16px;font:500 17px/1.45 I;resize:vertical}.m textarea:focus{outline:3px solid var(--m);border-color:var(--b)}.bt{width:100%;background:var(--k);color:#fff}.bt:hover{background:var(--b)}.de{margin-top:16px;font-size:15px;color:var(--s)}.er{background:var(--k);color:#fff;border-radius:15px;padding:15px 18px;margin-bottom:20px;font-weight:600}.hp{position:absolute;left:-9999px}
@media(max-width:900px){main{grid-template-columns:minmax(0,1fr);gap:30px;padding-top:20px}}@media(max-width:620px){header b{display:none}main{width:calc(100% - 24px)}.l{padding:0 8px}form,.ok{padding:26px 18px;border-radius:24px}}`
export const SUJETS = ['Je souhaite un entretien', 'J’ai une question sur un projet', 'Je veux vous présenter un poste']

export function pageMessage(v: Visiteur, o: { envoye?: boolean; erreur?: string; texte?: string; sujet?: number }): string {
  const bloc = o.envoye
    ? `<div class="ok" role="status"><h2>Message envoyé.</h2><p>Merci ${esc(v.nom.split(' ')[0])}. Je vous réponds à ${esc(v.email)}.</p><a class="bt" href="/portfolio">Revenir au portfolio ${FL}</a></div>`
    : `<form method="post" action="/portfolio/message">${o.erreur ? `<p class="er" role="alert">${esc(o.erreur)}</p>` : ''}
<fieldset><legend>Votre message concerne</legend><div class="ch">${SUJETS.map((t, i) => `<label><input type="radio" name="sujet" value="${i}" ${i === (o.sujet ?? 0) ? 'checked' : ''}>${t}</label>`).join('')}</div></fieldset>
<label class="m">Votre message<textarea name="texte" maxlength="3000" required>${esc(o.texte)}</textarea></label>
<button class="bt" type="submit">Envoyer ${FL}</button><p class="de">De ${esc(v.nom)}, ${esc(v.entreprise)}. Je vous réponds à ${esc(v.email)}.</p></form>`
  return `${tete('Écrire à Béranger', CSS4, ['/portfolio', 'Le portfolio'])}
<main><div class="l"><h1>On en parle ?</h1><p>Votre message arrive directement dans ma boîte. Je vous réponds moi-même.</p></div>${bloc}</main></body></html>`
}

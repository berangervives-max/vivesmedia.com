/* eslint-disable */
// @ts-nocheck -- moteur d'animation de la bannière, repris tel quel de la maquette validée le 01/01/2027.
/** Dessine le logo en points animés et fait réagir la réponse à chaque impact. Rend la fonction d'arrêt. */
export function animer(el, etat, montrer) {
  let raf = 0, actif = true

    const { banniere, toile, reponse } = el; if (!toile || !banniere) return;
    const ctx = toile.getContext('2d'), fond = toile.cloneNode(), fctx = fond.getContext('2d'), calme = matchMedia('(prefers-reduced-motion: reduce)');
    const PAS = 9, DUREE = 7.2, IMPACT = 2.7;
    fond.style.visibility = 'hidden'; toile.before(fond);
    let vifs = [], repos = [];
    let L = 0, H = 0, N = 0, P = null, cx = 0, cy = 0, vu = true, t0 = 0, garde = 1.9, sx = 0, sy = 0, vx = 0, vy = 0, touche = -1;
    const doux = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
    const sortie = (x) => 1 - Math.pow(1 - (x < 0 ? 0 : x > 1 ? 1 : x), 3);
    const elan = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    // Le logo en relief : trois branches qui convergent vers la réponse
    const mesurer = () => {
      const b = banniere.getBoundingClientRect(), r = reponse.getBoundingClientRect(), k = b.width / (banniere.offsetWidth || 1) || 1;
      L = banniere.offsetWidth; H = banniere.offsetHeight;
      const d = Math.min(Math.max(devicePixelRatio || 1, 2), 3); toile.width = Math.round(L * d); toile.height = Math.round(H * d); ctx.setTransform(toile.width / L, 0, 0, toile.height / H, 0, 0);
      const tel = L < 1000, u = tel ? 4.4 : 6.6, rx = (r.left - b.left) / k, ry = (r.top - b.top) / k, rh = r.height / k;
      cx = tel ? L / 2 : rx - 6; cy = tel ? ry - 6 : ry + rh / 2;
      const bras = [[-1, 0, 78], [-0.7071, -0.7071, 90], [-0.7071, 0.7071, 90]], zone = [];
      const boites = (e, liste, m) => { const g = document.createRange(); g.selectNodeContents(e); const q = g.getBoundingClientRect(); liste.push([(q.left - b.left) / k - m, (q.top - b.top) / k - m, (q.right - b.left) / k + m, (q.bottom - b.top) / k + m]); };
      boites(banniere.querySelector('h1').parentElement, zone, 0); // toute la colonne de texte forme une seule zone calme
      const loin = (l, x, y) => l.reduce((v, q) => Math.min(v, doux(Math.hypot(Math.max(q[0] - x, 0, x - q[2]), Math.max(q[1] - y, 0, y - q[3])) / (tel ? 56 : 110))), 1);
      const tout = [];
      for (let y = ((cy % PAS) + PAS) % PAS; y < H; y += PAS) for (let x = ((cx % PAS) + PAS) % PAS; x < L; x += PAS) {
        const net = 0.14 + 0.86 * loin(zone, x, y);
        let X = x - cx, Y = y - cy; if (tel) { const t = X; X = Y; Y = t; }
        let haut = 0, t = -1, n = 0;
        bras.forEach((a, i) => { const s = X * a[0] + Y * a[1], q = Math.abs(X * a[1] - Y * a[0]), l = a[2] * u, w = 10 * u; if (s > 0 && s < l && q < w) { const z = doux((1 - q / w) * 3.2) * doux((l - s) / (2.5 * u)); if (z > haut) { haut = z; t = Math.hypot(X, Y) / (90 * u); n = i; } } });
        if (X >= 0 && X < 18 * u && Math.abs(Y) < 84 * u) { const z = doux((1 - Math.abs(X - 9 * u) / (9.6 * u)) * 3.2) * doux((84 * u - Math.abs(Y)) / (2.5 * u)); if (z > haut) { haut = z; t = -1; } }
        tout.push(x, y, haut, t, n, Math.hypot(x - cx, y - cy), net);
      }
      P = new Float32Array(tout); N = tout.length / 7;
      vifs = []; repos = [];
      for (let i = 0; i < N; i++) (P[i * 7 + 2] > 0 ? vifs : repos).push(i);
      repos.sort((a, b) => P[a * 7 + 5] - P[b * 7 + 5]); // du plus proche au plus loin de la réponse
      fond.width = toile.width; fond.height = toile.height; fctx.setTransform(toile.width / L, 0, 0, toile.height / H, 0, 0);
      for (const i of repos) {
        const j = i * 7, net = P[j + 6], m = 236 - Math.round(2.6 * net) * 6.5;
        fctx.fillStyle = `rgb(${m | 0},${(m - 2) | 0},${(m - 7) | 0})`; fctx.beginPath(); fctx.arc(P[j], P[j + 1], 0.72 * (0.4 + net * 0.6), 0, 6.2832); fctx.fill();
      }
    };
    const dessiner = (T) => {
      ctx.clearRect(0, 0, L, H);
      const c = T < 0 ? 0 : T % DUREE, ouvert = T < 2 ? T / 1.9 : 1, avance = elan(c / IMPACT), choc = c - IMPACT;
      const rayon = choc > 0 ? sortie(choc / 2.6) * 1500 : -1, force = choc > 0 ? Math.pow(Math.max(0, 1 - choc / 2.6), 1.6) : 0;
      const paquets = new Map(); sx += (vx - sx) * 0.07; sy += (vy - sy) * 0.07;
      // Pendant l'ouverture, tout bouge. Ensuite : le logo, et les points que l'onde traverse.
      const plein = ouvert < 1; fond.style.visibility = plein ? 'hidden' : 'visible';
      let d0 = 0, d1 = 0;
      if (!plein && rayon >= 0 && force > 0.01) {
        const place = (v) => { let a = 0, b = repos.length; while (a < b) { const c = (a + b) >> 1; if (P[repos[c] * 7 + 5] < v) a = c + 1; else b = c; } return a; };
        d0 = place(rayon - 150); d1 = place(rayon + 150);
      }
      const total = plein ? N : vifs.length + d1 - d0;
      for (let k = 0; k < total; k++) {
        const i = plein ? k : k < vifs.length ? vifs[k] : repos[d0 + k - vifs.length];
        const j = i * 7, x = P[j], y = P[j + 1], h = P[j + 2], t = P[j + 3], n = P[j + 4], dist = P[j + 5];
        const a = ouvert < 1 ? sortie(ouvert * 2.1 - dist / 1100) : 1; if (a <= 0.01) continue;
        let z = h * (13 + 3 * Math.sin(T * 0.9 + dist * 0.012)), o = 0;
        if (t >= 0 && choc < 0.5) { // l'onde avance vers la réponse, avec une longue traîne
          const tete = 1.12 - avance * 1.2, e = t - tete;
          const f = (e < 0 ? Math.exp(e * 26) : Math.exp(-e * 4.2)) * doux(c / 0.5) * (choc > 0 ? 1 - choc / 0.5 : 1); o = f * h; z += f * h * 30;
        }
        if (rayon >= 0) { const e = (dist - rayon) / 74, f = Math.exp(-e * e) * force; z += f * 30; o = Math.max(o, f * f * (h > 0.2 ? 1 : 0.55)); }
        const g = z * 0.00015, X = x + (x - cx) * g + sx * z * 0.12, Y = y + (y - cy) * g - z * 0.06 + sy * z * 0.12;
        const v = Math.round(Math.min(15, (1.3 + h * 4.2 + z * 0.13) * P[j + 6] * a) * 2), q = Math.round(Math.min(1, o * 1.15) * 20 * P[j + 6]);
        const cle = v * 21 + q, taille = (0.72 + h * 0.5 + z * 0.032) * (0.4 + a * 0.6) * (0.4 + P[j + 6] * 0.6);
        let p = paquets.get(cle); if (!p) { p = new Path2D(); paquets.set(cle, p); }
        p.moveTo(X + taille, Y); p.arc(X, Y, taille, 0, 6.2832);
      }
      paquets.forEach((p, cle) => { const q = (cle % 21) / 20, v = 230 - Math.floor(cle / 21) * 3, m = (s, e) => Math.round(s + (e - s) * q); ctx.fillStyle = 'rgb(' + m(v, 255) + ',' + m(v - 2, 92) + ',' + m(v - 7, 34) + ')'; ctx.fill(p); });
    };
    const arret = () => calme.matches || etat.current.pause;
    const boucle = (ms) => {
      raf = 0; if (arret() || !vu) return; if (!t0) t0 = ms - garde * 1000;
      garde = (ms - t0) / 1000; dessiner(garde);
      const tour = Math.floor((garde - IMPACT) / DUREE); // à l'impact, la réponse réagit
      if (tour > touche) { touche = tour; if (!etat.current.choisi && !etat.current.avec && reponse.getBoundingClientRect().top < innerHeight * 0.55) { etat.current.choisi = true; montrer(true); } const e = reponse.querySelector('.cite'); if (e && e.animate) e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.035)', offset: 0.22 }, { transform: 'scale(1)' }], { duration: 900, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
      raf = requestAnimationFrame(boucle);
    };
    const lancer = () => { cancelAnimationFrame(raf); raf = 0; t0 = 0; if (arret()) dessiner(calme.matches ? 9 : garde); else if (vu) { dessiner(garde); raf = requestAnimationFrame(boucle); } };
    etat.current.lancer = lancer
    const refaire = () => { mesurer(); lancer(); };
    const bouge = (e) => { const b = banniere.getBoundingClientRect(); vx = (e.clientX - b.left) / b.width - 0.5; vy = (e.clientY - b.top) / b.height - 0.5; };
    const sort = () => { vx = 0; vy = 0; };
    const ro = new ResizeObserver(refaire); ro.observe(banniere);
    const io = new IntersectionObserver((x) => { vu = x[0].isIntersecting; lancer(); }); io.observe(banniere);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (actif) refaire(); });
    calme.addEventListener('change', lancer); banniere.addEventListener('pointermove', bouge); banniere.addEventListener('pointerleave', sort);
    garde = 0; if (calme.matches) montrer(true); refaire();
    
  return () => { actif = false; fond.remove(); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); calme.removeEventListener('change', lancer); banniere.removeEventListener('pointermove', bouge); banniere.removeEventListener('pointerleave', sort); }
}

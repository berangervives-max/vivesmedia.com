// Neuf petites scènes, une par service. Repère commun 480 x 300, dessinées pour un fond sombre.
// Classes : « a » = arrive en montant, « t » = trait qui se dessine, « p » = pastille qui apparaît (ordre donné par --i).
const O = '#ff5c22', W = '#fff', G = '#3a3d46', M = '#9a9eaa', K = '#101114'
const d = (i: number) => ({ '--i': i }) as React.CSSProperties
const T = ({ x, y, s = 16, c = W, w = 600, children }: { x: number; y: number; s?: number; c?: string; w?: number; children: React.ReactNode }) => (
  <text x={x} y={y} fontSize={s} fill={c} fontWeight={w}>{children}</text>
)

const SCENES: Record<string, React.ReactNode> = {
  'site-ecommerce': (
    <>
      {[0, 1, 2].map(i => (
        <g key={i} className="a" style={d(i)}>
          <rect x={24 + i * 104} y="40" width="92" height="150" rx="6" fill={W} />
          <rect x={32 + i * 104} y="48" width="76" height="80" rx="3" fill={i === 1 ? O : '#dfe1e6'} />
          <rect x={32 + i * 104} y="140" width="52" height="7" fill={K} /><rect x={32 + i * 104} y="154" width="30" height="7" fill={M} />
          <rect x={32 + i * 104} y="170" width="76" height="12" rx="3" fill={K} />
        </g>
      ))}
      <path className="t" pathLength="1" d="M174 200V232H336" stroke={O} strokeWidth="3" fill="none" style={d(3)} />
      <g className="a" style={d(5)}>
        <rect x="344" y="104" width="116" height="164" rx="6" fill={W} />
        <T x={358} y={132} c={K} s={16} w={700}>Panier</T>
        <rect x="358" y="146" width="22" height="22" rx="3" fill={O} /><rect x="388" y="149" width="58" height="6" fill={K} /><rect x="388" y="160" width="34" height="6" fill={M} />
        <path d="M358 186H446" stroke="#dfe1e6" strokeWidth="2" /><rect x="358" y="198" width="40" height="7" fill={M} /><rect x="416" y="198" width="30" height="7" fill={K} />
        <rect x="358" y="222" width="88" height="30" rx="5" fill={O} /><T x={381} y={242} c={K} s={16} w={700}>Payer</T>
      </g>
    </>
  ),
  'site-vitrine': (
    <>
      <g className="a" style={d(0)}><rect x="24" y="30" width="270" height="240" rx="6" fill={W} /><path d="M24 54H294" stroke="#dfe1e6" strokeWidth="2" /><rect x="40" y="39" width="46" height="8" fill={K} /><rect x="212" y="40" width="66" height="6" fill={M} /></g>
      <rect className="a" style={d(1)} x="40" y="70" width="238" height="86" rx="3" fill="#dfe1e6" /><path className="t" pathLength="1" style={d(2)} d="M40 150L108 98L152 132L196 104L278 150" stroke={M} strokeWidth="3" fill="none" />
      <g className="a" style={d(3)}><rect x="40" y="172" width="150" height="14" fill={K} /><rect x="40" y="194" width="110" height="8" fill={M} /><rect x="40" y="218" width="132" height="34" rx="5" fill={O} /><T x={53} y={241} c={K} s={16} w={700}>Me contacter</T></g>
      <path className="t" pathLength="1" style={d(5)} d="M172 235H314" stroke={O} strokeWidth="3" fill="none" />
      <g className="a" style={d(7)}><rect x="314" y="196" width="150" height="78" rx="6" fill={W} /><rect x="330" y="212" width="30" height="22" rx="3" fill={K} /><path d="M331 214L345 225L359 214" stroke={W} strokeWidth="2" fill="none" /><T x={370} y={229} c={K} s={16} w={700}>Demande</T><rect x="330" y="246" width="110" height="6" fill={M} /><rect x="330" y="258" width="70" height="6" fill={M} /></g>
    </>
  ),
  'site-catalogue': (
    <>
      <g className="a" style={d(0)}><rect x="24" y="30" width="116" height="240" rx="6" fill={G} />{['Table', 'Assise', 'Banc'].map((t, i) => (<g key={t}><rect x="40" y={52 + i * 36} width="18" height="18" rx="3" fill={i === 0 ? O : 'none'} stroke={i === 0 ? O : M} strokeWidth="2" /><T x={68} y={66 + i * 36} s={16} w={500}>{t}</T></g>))}<path d="M40 190H124" stroke={M} strokeWidth="3" /><circle cx="96" cy="190" r="8" fill={O} /></g>
      {[0, 1, 2, 3, 4, 5].map(i => (
        <g key={i} className="a" style={d(i + 1)}><rect x={156 + (i % 3) * 104} y={30 + Math.floor(i / 3) * 124} width="96" height="116" rx="5" fill={W} opacity={[0, 2, 4].includes(i) ? 1 : 0.22} /><rect x={184 + (i % 3) * 104} y={62 + Math.floor(i / 3) * 124} width="40" height="6" fill={K} /><path d={`M${190 + (i % 3) * 104} ${68 + Math.floor(i / 3) * 124}v30M${218 + (i % 3) * 104} ${68 + Math.floor(i / 3) * 124}v30`} stroke={K} strokeWidth="4" /><rect x={168 + (i % 3) * 104} y={118 + Math.floor(i / 3) * 124} width="56" height="7" fill={M} /></g>
      ))}
    </>
  ),
  seo: (
    <>
      <g className="a" style={d(0)}><rect x="24" y="26" width="432" height="40" rx="20" fill={W} /><circle cx="48" cy="45" r="7" fill="none" stroke={K} strokeWidth="3" /><path d="M53 50l6 6" stroke={K} strokeWidth="3" /><T x={72} y={51} c={K} s={16} w={500}>menuisier avignon</T></g>
      {[1, 2, 3].map(i => (<g key={i} className="a" style={d(i)}><rect x="24" y={84 + i * 48} width="432" height="40" rx="5" fill={G} /><rect x="60" y={95 + i * 48} width={[0, 180, 150, 210][i]} height="7" fill={M} /><rect x="60" y={109 + i * 48} width={[0, 260, 300, 230][i]} height="5" fill="#5a5e69" /><T x={36} y={109 + i * 48} c={M} s={16}>{i + 1}</T></g>))}
      <g className="monte"><rect x="24" y="84" width="432" height="40" rx="5" fill={O} /><T x={36} y={109} c={K} s={16} w={700}>1</T><T x={60} y={109} c={K} s={16} w={700}>Votre entreprise</T></g>
    </>
  ),
  'visibilite-ia': (
    <>
      <g className="a" style={d(0)}><rect x="150" y="30" width="306" height="46" rx="8" fill={G} /><T x={166} y={58} s={16} w={500}>Quel paysagiste près d’Avignon ?</T></g>
      <g className="a" style={d(2)}><rect x="24" y="96" width="348" height="170" rx="8" fill={W} /><rect x="42" y="118" width="270" height="7" fill={M} /><rect x="42" y="134" width="220" height="7" fill={M} /></g>
      <g className="a" style={d(4)}><rect x="42" y="158" width="312" height="42" rx="5" fill={O} /><T x={56} y={184} c={K} s={16} w={700}>Votre entreprise</T><T x={278} y={184} c={K} s={16}>source</T></g>
      <g className="a" style={d(5)}><rect x="42" y="216" width="290" height="7" fill={M} /><rect x="42" y="232" width="180" height="7" fill={M} /></g>
    </>
  ),
  'video-contenu-ia': (
    <>
      {[0, 1, 2, 3].map(i => (<g key={i} className="a" style={d(i)}><rect x={24 + i * 110} y={i % 2 ? 48 : 26} width="100" height="178" rx="7" fill={[O, W, G, W][i]} />{[<path key="0" d="M62 98l30 18l-30 18z" fill={K} />, <path key="1" d="M134 190l36-50l24 30l16-18l24 38z" fill={K} />, <circle key="2" cx="294" cy="106" r="26" fill={O} />, <g key="3"><rect x="366" y="86" width="76" height="10" fill={K} /><rect x="366" y="104" width="52" height="10" fill={O} /></g>][i]}</g>))}
      <path d="M24 256H454" stroke={G} strokeWidth="6" /><path className="t" pathLength="1" style={d(4)} d="M24 256H454" stroke={O} strokeWidth="6" />
      {[0, 1, 2, 3].map(i => (<circle key={i} className="p" style={d(5 + i)} cx={74 + i * 110} cy="256" r="9" fill={W} />))}
    </>
  ),
  'crm-automatisation': (
    <>
      <path className="t" pathLength="1" style={d(1)} d="M132 150H186" stroke={O} strokeWidth="3" fill="none" />
      <path className="t" pathLength="1" style={d(3)} d="M294 150H318V64H342M294 150H342M294 150H318V236H342" stroke={O} strokeWidth="3" fill="none" />
      <g className="a" style={d(0)}><rect x="24" y="116" width="108" height="68" rx="6" fill={W} /><T x={42} y={147} c={K} s={16} w={700}>Demande</T><T x={42} y={166} c="#565a66" s={16}>du site</T></g>
      <g className="a" style={d(2)}><rect x="186" y="116" width="108" height="68" rx="6" fill={O} /><T x={204} y={147} c={K} s={16} w={700}>Tri</T><T x={204} y={166} c={K} s={16}>par type</T></g>
      {['Devis', 'Relance', 'Agenda'].map((t, i) => (<g key={t} className="a" style={d(4 + i)}><rect x="342" y={38 + i * 86} width="114" height="52" rx="6" fill={W} /><T x={358} y={70 + i * 86} c={K} s={16} w={700}>{t}</T><path d={`M426 ${64 + i * 86}l6 6l11 -12`} stroke={K} strokeWidth="3" fill="none" /></g>))}
      <circle className="flux" r="6" cx="132" cy="150" fill={W} />
    </>
  ),
  'formation-ia': (
    <>
      <g className="a" style={d(0)}><rect x="24" y="30" width="204" height="240" rx="6" fill={G} /><T x={42} y={62} s={16} w={700}>Votre consigne</T>{[78, 96, 114].map((y, i) => <rect key={y} x="42" y={y} width={[160, 140, 96][i]} height="8" fill={M} />)}<rect className="p" style={d(1)} x="42" y="146" width="80" height="26" rx="13" fill={O} /><rect className="p" style={d(2)} x="130" y="146" width="70" height="26" rx="13" fill={O} /><rect className="p" style={d(3)} x="42" y="182" width="112" height="26" rx="13" fill={O} /><T x={56} y={164} c={K} s={16} w={700}>métier</T><T x={148} y={164} c={K} s={16} w={700}>ton</T><T x={56} y={200} c={K} s={16} w={700}>exemples</T></g>
      <path className="t" pathLength="1" style={d(4)} d="M234 150H268M258 140L268 150L258 160" stroke={O} strokeWidth="3" fill="none" />
      <g className="a" style={d(5)}><rect x="276" y="30" width="180" height="240" rx="6" fill={W} /><T x={294} y={62} c={K} s={16} w={700}>Un devis clair</T>{[82, 100, 118, 150, 168, 186].map((y, i) => <rect key={y} x="294" y={y} width={[144, 130, 90, 144, 120, 60][i]} height="8" fill={i === 3 ? O : '#c5c8d0'} />)}<rect x="294" y="224" width="76" height="26" rx="4" fill={K} /><T x={307} y={242} s={16}>Prêt</T></g>
    </>
  ),
  maintenance: (
    <>
      <path d="M60 232H420" stroke={G} strokeWidth="4" /><path className="t" pathLength="1" style={d(0)} d="M60 232H420" stroke={O} strokeWidth="4" />
      {['Mise à jour', 'Sauvegarde', 'Contrôle'].map((t, i) => (
        <g key={t} className="a" style={d(1 + i * 2)}><rect x={24 + i * 148} y="58" width="136" height="124" rx="6" fill={W} /><T x={42 + i * 148} y={162} c={K} s={16} w={700}>{t}</T>
          {[<path key="0" transform="translate(-4 0)" d="M72 84a24 24 0 1 1 -9 30M72 84v-14M72 84h14" stroke={K} strokeWidth="5" fill="none" />, <path key="1" d="M190 96h46v34h-46zM196 84h34M202 74h22" stroke={K} strokeWidth="5" fill="none" />, <path key="2" d="M340 106l16 16l32 -36" stroke={O} strokeWidth="7" fill="none" />][i]}
          <circle cx={92 + i * 148} cy="232" r="10" fill={O} /></g>
      ))}
    </>
  ),
}

export default function SceneService({ slug }: { slug: string }) {
  return <svg className="vm-sc" viewBox="0 0 480 300" aria-hidden="true">{SCENES[slug]}</svg>
}

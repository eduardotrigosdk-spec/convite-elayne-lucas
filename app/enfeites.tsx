/**
 * Ornamentos e ícones, desenhados à mão em SVG.
 *
 * Nada vem de biblioteca: num convite o peso importa (a pessoa abre pelo
 * WhatsApp, às vezes com internet ruim), e são poucos desenhos.
 */

type Props = React.SVGProps<SVGSVGElement>

/* ── O lacre de cera dourada ──────────────────────────────────────────────

   Ouro fosco, com aro grosso, as iniciais, uma flor, a data em curva e uma
   pérola no centro.

   Tudo que parece gravado é RELEVO, e relevo aqui é feito sem filtro: cada
   traço é desenhado três vezes — uma sombra deslocada para baixo e à
   direita, uma luz deslocada para cima e à esquerda, e o traço em si por
   cima. Com a luz vindo sempre do mesmo canto, o olho lê volume.

   Não uso filtro de SVG (feSpecularLighting faria isto "de verdade") porque
   o lacre se mexe durante a abertura, e filtro recalculado a cada quadro
   engasga em celular.

   `id` existe porque o lacre aparece mais de uma vez na página, e gradiente
   de SVG é achado por id: dois lacres com o mesmo id e o segundo pinta com
   o gradiente do primeiro.                                                */

const COR = { sombra: '#84601f', luz: '#f8e6ad', face: '#dcb862' }

/** Desenha a mesma coisa três vezes: sombra, luz e face. */
function Relevo({ children, forca = 1 }: {
  children: (cor: string) => React.ReactNode
  forca?: number
}) {
  return (
    <>
      <g transform={`translate(${0.9 * forca} ${1.2 * forca})`} opacity="0.85">
        {children(COR.sombra)}
      </g>
      <g transform={`translate(${-0.7 * forca} ${-0.9 * forca})`} opacity="0.9">
        {children(COR.luz)}
      </g>
      {children(COR.face)}
    </>
  )
}

const n2 = (v: number) => v.toFixed(2)

/* O contorno do lacre: um círculo que não é perfeito. Cera prensada escorre
   um pouco para os lados, e um círculo exato denunciaria o vetor. */
const BORDA = (() => {
  const pts: string[] = []
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2
    const r = 95 + 1.5 * Math.sin(a * 3 + 0.6) + 1.1 * Math.sin(a * 7 + 2.1) + 0.6 * Math.sin(a * 13)
    pts.push(`${n2(100 + r * Math.cos(a))} ${n2(100 + r * Math.sin(a))}`)
  }
  return `M${pts.join('L')}Z`
})()

/* A flor: uma roseta de cinco pétalas, r = base + onda·cos(5θ). */
const FLOR = (() => {
  const pts: string[] = []
  for (let i = 0; i <= 100; i++) {
    const a = (i / 100) * Math.PI * 2
    const r = 11.5 + 4.2 * Math.cos(5 * a + Math.PI)
    pts.push(`${n2(r * Math.cos(a - Math.PI / 2))} ${n2(r * Math.sin(a - Math.PI / 2))}`)
  }
  return `M${pts.join('L')}Z`
})()

/** Uma folha pontuda com a nervura do meio, já posicionada e girada. */
function folha(x: number, y: number, ang: number, comp: number) {
  const larg = comp * 0.3
  return {
    d: `M0 0Q${n2(comp * 0.45)} ${n2(-larg)} ${comp} 0Q${n2(comp * 0.45)} ${n2(larg)} 0 0ZM1 0L${n2(comp * 0.84)} 0`,
    t: `translate(${x} ${y}) rotate(${ang})`,
  }
}

const FOLHAS = [folha(149, 113, -42, 21), folha(151, 133, -22, 20), folha(145, 151, 4, 17)]

const TRACO = {
  fill: 'none',
  strokeWidth: 2.1,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

export function Lacre({
  id = 'lacre',
  iniciais = ['L', 'E'],
  data = '20.03.27',
  ...p
}: Props & { id?: string; iniciais?: [string, string]; data?: string }) {
  const g = (nome: string) => `${id}-${nome}`

  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" {...p}>
      <defs>
        {/* ouro fosco: sem branco estourado, a luz é só um tom acima */}
        <radialGradient id={g('corpo')} cx="32%" cy="26%" r="90%">
          <stop offset="0%" stopColor="#ecd08a" />
          <stop offset="42%" stopColor="#d2a853" />
          <stop offset="82%" stopColor="#b08535" />
          <stop offset="100%" stopColor="#8e6925" />
        </radialGradient>
        <radialGradient id={g('prato')} cx="38%" cy="32%" r="80%">
          <stop offset="0%" stopColor="#d8b05a" />
          <stop offset="100%" stopColor="#b98e3d" />
        </radialGradient>
        {/* o aro: claro onde a luz bate (cima, esquerda), escuro do outro lado */}
        <linearGradient id={g('aro')} x1="0.15" y1="0.1" x2="0.85" y2="0.9">
          <stop offset="0%" stopColor="#fbeab4" stopOpacity="0.75" />
          <stop offset="45%" stopColor="#d2a853" stopOpacity="0" />
          <stop offset="100%" stopColor="#6e4f17" stopOpacity="0.5" />
        </linearGradient>
        {/* a beirada de dentro do aro faz o contrário: sombra em cima, luz embaixo */}
        <linearGradient id={g('degrau')} x1="0.15" y1="0.1" x2="0.85" y2="0.9">
          <stop offset="0%" stopColor="#6e4f17" stopOpacity="0.75" />
          <stop offset="50%" stopColor="#b98e3d" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#fbeab4" stopOpacity="0.8" />
        </linearGradient>
        <radialGradient id={g('perola')} cx="36%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#f6efe6" />
          <stop offset="100%" stopColor="#c9b9a6" />
        </radialGradient>
        {/* o caminho da data: do lado esquerdo até embaixo, por fora */}
        <path id={g('curva')} d="M34.3 110.3A66.5 66.5 0 0 0 91.9 166" />
      </defs>

      {/* corpo e aro */}
      <path d={BORDA} fill={`url(#${g('corpo')})`} />
      <circle cx="100" cy="100" r="87.5" fill="none" stroke={`url(#${g('aro')})`} strokeWidth="13" />

      {/* o prato rebaixado */}
      <circle cx="100" cy="100" r="79" fill={`url(#${g('prato')})`} />
      <circle cx="100" cy="100" r="79" fill="none" stroke={`url(#${g('degrau')})`} strokeWidth="2.6" />

      {/* filete: dois arcos, abrindo espaço para a data e para a flor */}
      <Relevo forca={0.8}>
        {(cor) => (
          <g stroke={cor} {...TRACO} strokeWidth={1.7}>
            <path d="M30.4 106.1A70 70 0 0 1 127 35.4" />
            <path d="M146 152.6A70 70 0 0 1 106 169.7" />
          </g>
        )}
      </Relevo>

      {/* flor, botão, haste e folhas */}
      <Relevo>
        {(cor) => (
          <g stroke={cor} {...TRACO}>
            <g transform="translate(142 58)">
              <path d={FLOR} />
              <circle r="3.4" />
              {[0, 72, 144, 216, 288].map((a) => (
                <path key={a} d="M0 -4.6V-8.4" transform={`rotate(${a + 36})`} strokeWidth={1.3} />
              ))}
            </g>
            <path d="M141.5 73.5C147 98 153 128 146 152.6" />
            <path d="M144.6 100C139 100 133 98 129 94" />
            <ellipse cx="124.6" cy="90" rx="5.6" ry="7.6" transform="rotate(-38 124.6 90)" />
            <path d="M121 95.5 127.6 86" strokeWidth={1.3} />
            {FOLHAS.map((f, i) => (
              <path key={i} d={f.d} transform={f.t} strokeWidth={1.8} />
            ))}
          </g>
        )}
      </Relevo>

      {/* as iniciais, com os arabescos */}
      <Relevo>
        {(cor) => (
          <g>
            <g fill={cor}>
              <text x="74" y="92" textAnchor="middle" className="lacre__letra">{iniciais[0]}</text>
              <text x="113" y="151" textAnchor="middle" className="lacre__letra">{iniciais[1]}</text>
            </g>
            <g stroke={cor} {...TRACO} strokeWidth={1.9}>
              <path d="M53 74C40 78 38 98 54 104 72 110 88 96 104 96 112 96 117 100 119 105" />
              <path d="M100 153C110 160 126 160 134 152" />
            </g>
          </g>
        )}
      </Relevo>

      {/* a data, acompanhando a curva */}
      <Relevo forca={0.7}>
        {(cor) => (
          <text className="lacre__data" fill={cor}>
            <textPath href={`#${g('curva')}`} startOffset="50%" textAnchor="middle">{data}</textPath>
          </text>
        )}
      </Relevo>

      {/* a pérola: sombra, engaste dourado, pérola e o ponto de luz */}
      <circle cx="101" cy="109" r="8.6" fill="#5c400f" opacity="0.4" />
      <circle cx="100" cy="107" r="8.8" fill="#c79b45" stroke="#f8e6ad" strokeWidth="0.9" />
      <circle cx="100" cy="107" r="6.6" fill={`url(#${g('perola')})`} />
      <ellipse cx="97.6" cy="104.4" rx="2.3" ry="1.5" fill="#fff" opacity="0.95"
               transform="rotate(-30 97.6 104.4)" />
    </svg>
  )
}

/* ── A frente do envelope ─────────────────────────────────────────────────

   Um envelope de verdade é feito de quatro abas: duas laterais, a de baixo
   por cima delas, e a de cima (que é a que abre, e fica em outro elemento).
   Desenhar a frente como um retângulo liso com um V é o que deixa com cara
   de ícone. Aqui cada aba tem a sua luz, e a de baixo faz sombra nas duas
   laterais.

   A região do V, em cima, fica vazada: é por ela que o cartão aparece.    */

export const Bolso = (p: Props) => (
  <svg viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true" {...p}>
    <defs>
      <linearGradient id="bolso-esq" x1="0" y1="0" x2="1" y2="0.4">
        <stop offset="0%" stopColor="#b56c50" />
        <stop offset="100%" stopColor="#a25c42" />
      </linearGradient>
      <linearGradient id="bolso-dir" x1="1" y1="0" x2="0" y2="0.4">
        <stop offset="0%" stopColor="#ab6348" />
        <stop offset="100%" stopColor="#9a563d" />
      </linearGradient>
      <linearGradient id="bolso-baixo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#c07a5d" />
        <stop offset="100%" stopColor="#ab6449" />
      </linearGradient>
      <filter id="bolso-sombra" x="-10%" y="-20%" width="120%" height="140%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
    </defs>

    {/* sombra das bordas do V sobre o cartão que está dentro */}
    <path d="M0 -4 200 182 400 -4" fill="none" stroke="#3d1c10" strokeWidth="10"
          opacity="0.4" filter="url(#bolso-sombra)" />

    {/* abas laterais */}
    <path d="M0 0 200 186 0 300Z" fill="url(#bolso-esq)" />
    <path d="M400 0 200 186 400 300Z" fill="url(#bolso-dir)" />

    {/* sombra que a aba de baixo joga nas laterais */}
    <path d="M0 300 200 176 400 300" fill="none" stroke="#3d1c10" strokeWidth="9"
          opacity="0.32" filter="url(#bolso-sombra)" />

    {/* aba de baixo, por cima */}
    <path d="M0 300 200 180 400 300Z" fill="url(#bolso-baixo)" />

    {/* fio de luz na dobra da aba de baixo, e nas bordas do V */}
    <path d="M0 300 200 180 400 300" fill="none" stroke="#e0a688" strokeWidth="1.1" opacity="0.7" />
    <path d="M0 0 200 186 400 0" fill="none" stroke="#d99a7b" strokeWidth="1" opacity="0.55" />
  </svg>
)

/* ── Ramos ─────────────────────────────────────────────────────────────── */

/* Horizontal. Caule curvo e folhas alternadas, decrescendo até a ponta —
   ramo simétrico de linha reta parece carimbo. */
export const Ramo = (p: Props) => {
  const folhas: [number, number, number, number][] = [
    [30, 14, -32, 1.0], [44, 34, 28, 0.95],
    [56, 12, -26, 0.92], [70, 35, 24, 0.88],
    [82, 11, -22, 0.82], [96, 34, 20, 0.76],
    [108, 13, -18, 0.68], [120, 32, 16, 0.6],
  ]
  return (
    <svg viewBox="0 0 160 48" fill="none" aria-hidden="true" {...p}>
      <path d="M14 26c26-7 54-6 80-2 18 3 34 2 52-2"
            stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
      {folhas.map(([x, y, r, e], i) => (
        <ellipse key={i} cx={x} cy={y} rx={10 * e} ry={6.2 * e} fill="currentColor"
                 opacity={0.78 - i * 0.045} transform={`rotate(${r} ${x} ${y})`} />
      ))}
      <circle cx="146" cy="22" r="2.8" fill="currentColor" opacity="0.7" />
    </svg>
  )
}

/* Galho grande, para os cantos. Duas hastes saindo da mesma base. */
export const Galho = (p: Props) => {
  const haste = (
    curva: string,
    folhas: [number, number, number, number][],
  ) => (
    <g>
      <path d={curva} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" />
      {folhas.map(([x, y, r, e], i) => (
        <ellipse key={i} cx={x} cy={y} rx={15 * e} ry={8.4 * e} fill="currentColor"
                 opacity={0.88 - i * 0.05} transform={`rotate(${r} ${x} ${y})`} />
      ))}
    </g>
  )
  return (
    <svg viewBox="0 0 220 260" fill="none" aria-hidden="true" {...p}>
      {haste('M18 250C40 196 76 140 128 92c22-20 42-34 60-44', [
        [36, 196, -68, 1], [62, 186, 16, 0.96], [58, 150, -60, 0.92],
        [88, 144, 12, 0.88], [86, 112, -54, 0.82], [116, 108, 6, 0.76],
        [118, 80, -46, 0.68], [146, 78, 0, 0.6], [152, 56, -40, 0.5],
      ])}
      {haste('M18 250C22 190 22 130 40 70c6-20 14-36 22-50', [
        [10, 190, -112, 0.8], [36, 172, -24, 0.78], [14, 140, -108, 0.72],
        [42, 120, -28, 0.68], [26, 92, -104, 0.6], [52, 72, -34, 0.52],
        [44, 46, -98, 0.44],
      ])}
    </svg>
  )
}

/* ── Ícones ────────────────────────────────────────────────────────────── */

const traco = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export const IconeLocal = (p: Props) => (
  <svg {...traco} {...p}>
    <path d="M20 10.2c0 5.3-6.2 10.4-7.6 11.4a.7.7 0 0 1-.8 0C10.2 20.6 4 15.5 4 10.2a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
)

export const IconePresenca = (p: Props) => (
  <svg {...traco} {...p}>
    <path d="M15.6 20.4v-1.8a3.6 3.6 0 0 0-3.6-3.6H6.6A3.6 3.6 0 0 0 3 18.6v1.8" />
    <circle cx="9.3" cy="7.8" r="3.6" />
    <path d="m16.2 11.4 2.1 2.1 3.3-3.6" />
  </svg>
)

export const IconeTraje = (p: Props) => (
  <svg {...traco} {...p}>
    <path d="M9.2 3.2 12 6l2.8-2.8 3.9 1.9A2.6 2.6 0 0 1 20.2 7v2.4h-3v11.4H6.8V9.4h-3V7a2.6 2.6 0 0 1 1.5-1.9Z" />
    <path d="M12 6v5.2" />
  </svg>
)

export const IconeCalendario = (p: Props) => (
  <svg {...traco} {...p}>
    <rect x="3.4" y="5" width="17.2" height="16" rx="2.2" />
    <path d="M3.4 9.8h17.2M8.4 3v4M15.6 3v4" />
  </svg>
)

export const Coracao = (p: Props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}
       strokeLinejoin="round" aria-hidden="true" {...p}>
    <path d="M12 20.4s-7.6-4.6-7.6-10.2A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.6 2.6c0 5.6-7.6 10.2-7.6 10.2Z" />
  </svg>
)

export const Seta = (p: Props) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.7}
       strokeLinecap="round" strokeLinejoin="round" width="15" height="15"
       aria-hidden="true" {...p}>
    <path d="M3 8h10M9 4l4 4-4 4" />
  </svg>
)

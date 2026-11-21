// Gera app/formas.css: os polígonos que não dá para escrever à mão.
//
//   --aba       a aba do envelope, com ombros recortados e arco (dobra em cima)
//   --aba-inv   a mesma forma de cabeça para baixo, para o forro quando abre
//   --rasgo-*   bordas de papel rasgado
//
// Rodar de novo só se quiser mudar o desenho:  node scripts/formas.mjs
//
// A semente é fixa de propósito. Com Math.random() o rasgo mudaria a cada
// execução, e um commit sem alteração nenhuma viraria um diff de 300 linhas.
import { writeFile } from 'node:fs/promises'

function semente(s) {
  return () => {
    s |= 0; s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const n = (v) => +v.toFixed(2)

/* ── A aba ────────────────────────────────────────────────────────────────
   Em % da própria caixa. A dobra é a borda de cima (y = 0); a ponta do arco
   fica embaixo (y = 100).

     lado reto  →  mordida côncava  →  degrau  →  arco grande

   A mordida é um quarto de elipse centrado no canto que ela come — por isso
   fica côncava, como recorte de papel de carta antigo.                    */

const LADO = 15          // até onde o lado desce reto
const MORD = { rx: 7, ry: 11 }
const DEGRAU = 4
const OMBRO = LADO + MORD.ry                // altura onde o arco começa
const ARCO = { rx: 50 - MORD.rx - DEGRAU, ry: 100 - OMBRO }

function aba() {
  const p = [[0, 0], [100, 0], [100, LADO]]

  for (let i = 1; i <= 8; i++) {            // mordida direita
    const t = (i / 8) * (Math.PI / 2)
    p.push([100 - MORD.rx * Math.sin(t), OMBRO - MORD.ry * Math.cos(t)])
  }
  p.push([100 - MORD.rx - DEGRAU, OMBRO])

  for (let i = 1; i < 40; i++) {            // arco, da direita para a esquerda
    const a = (i / 40) * Math.PI
    p.push([50 + ARCO.rx * Math.cos(a), OMBRO + ARCO.ry * Math.sin(a)])
  }
  p.push([MORD.rx + DEGRAU, OMBRO], [MORD.rx, OMBRO])

  for (let i = 1; i <= 8; i++) {            // mordida esquerda
    const t = (1 - i / 8) * (Math.PI / 2)
    p.push([MORD.rx * Math.sin(t), OMBRO - MORD.ry * Math.cos(t)])
  }
  return p
}

const poli = (pts) => `polygon(${pts.map(([x, y]) => `${n(x)}% ${n(y)}%`).join(', ')})`

const pontosAba = aba()
const abaCss = poli(pontosAba)
const abaInvCss = poli(pontosAba.map(([x, y]) => [x, 100 - y]))

/* ── Papel rasgado ────────────────────────────────────────────────────────
   Ao longo da borda a posição é em %, para acompanhar qualquer tamanho de
   cartão. A profundidade do rasgo é em px: rasgo em % ficaria gigante num
   cartão alto e invisível num baixo.

   O valor anda aos poucos (passeio aleatório) com um ou outro dente maior.
   Ruído puro, ponto a ponto, parece serrilha de tesoura, não rasgo.       */

function rasgo(seed, fundo = 5) {
  const r = semente(seed)
  const borda = (passos) => {
    const out = []
    let v = r() * fundo
    for (let i = 0; i <= passos; i++) {
      v += (r() - 0.5) * fundo * 0.9
      if (r() < 0.07) v += (r() - 0.3) * fundo      // um dente
      v = Math.min(Math.max(v, 0), fundo)
      out.push([i / passos, v])
    }
    return out
  }

  const pts = []
  for (const [t, v] of borda(46)) pts.push(`${n(t * 100)}% ${n(v)}px`)                          // cima
  for (const [t, v] of borda(34)) pts.push(`calc(100% - ${n(v)}px) ${n(t * 100)}%`)             // direita
  for (const [t, v] of borda(46)) pts.push(`${n((1 - t) * 100)}% calc(100% - ${n(v)}px)`)       // baixo
  for (const [t, v] of borda(34)) pts.push(`${n(v)}px ${n((1 - t) * 100)}%`)                    // esquerda
  return `polygon(${pts.join(', ')})`
}

const css = `/* GERADO por scripts/formas.mjs — não edite à mão. */

:root {
  --aba: ${abaCss};

  --aba-inv: ${abaInvCss};

  --rasgo-a: ${rasgo(11)};

  --rasgo-b: ${rasgo(29)};

  --rasgo-c: ${rasgo(47)};
}
`

await writeFile(new URL('../app/formas.css', import.meta.url), css, 'utf8')
console.log(`aba: ${pontosAba.length} pontos | arquivo: ${(css.length / 1024).toFixed(1)} KB`)

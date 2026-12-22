'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'
import { Bolso, Galho, Lacre, Ramo } from './enfeites'

/**
 * O envelope que abre conforme a pessoa arrasta a tela.
 *
 * A coreografia, em ordem:
 *
 *   1. o lacre descola e sobe um pouco, com a sombra crescendo embaixo
 *   2. a aba gira 180°, escurecendo enquanto levanta e clareando ao deitar
 *   3. o forro aparece — a igreja, recortada em arco — e assenta
 *   4. o lacre pousa de volta, agora no bico do bolso
 *   5. o cartão sobe de dentro, e o texto entra linha por linha
 *
 * Depois disso nada some: o envelope aberto vira o cabeçalho do convite e
 * sai rolando junto com a página, como o resto do papel.
 *
 * Três coisas fazem o movimento parecer caro, e nenhuma é "mais animação":
 *
 * - O progresso PERSEGUE a rolagem, não a copia. O dedo joga o alvo para
 *   frente e o valor desenhado vai atrás, uma fração do caminho por quadro.
 *   Arrasto picotado — que é como todo mundo rola — vira movimento contínuo,
 *   e no fim há um assentamento em vez de parada seca.
 *
 * - Cada peça tem a sua curva e o seu tempo, e os tempos se sobrepõem. A aba
 *   ainda não terminou de deitar quando o forro começa a assentar; o cartão
 *   já está subindo quando o lacre pousa. Uma coisa de cada vez parece
 *   apresentação de slides.
 *
 * - A luz muda. A aba escurece ao ficar de lado para quem olha, a sombra
 *   dela some do bolso quando ela levanta. É o que separa "papel girando" de
 *   "retângulo girando".
 *
 * Só transform e opacity são animados, que é o que o navegador resolve sem
 * refazer o layout nem repintar.
 */

/* Curvas, nomeadas pelo que fazem. */
const desacelera = (t: number) => 1 - Math.pow(1 - t, 3)
const comPeso = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/** Recorta um trecho do progresso e devolve 0..1 dentro dele. */
const trecho = (p: number, de: number, ate: number) =>
  Math.min(Math.max((p - de) / (ate - de), 0), 1)

const RAD = Math.PI / 180

export default function Envelope() {
  const cena = useRef<HTMLDivElement>(null)
  const palco = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const elCena = cena.current
    const elPalco = palco.current
    if (!elCena || !elPalco) return

    function pintar(p: number) {
      const s = elPalco!.style
      const por = (nome: string, v: number) => s.setProperty(nome, v.toFixed(4))

      // A aba. O ângulo vai de 0 (fechada) a 180 (deitada para cima).
      const abre = comPeso(trecho(p, 0.05, 0.5))
      const ang = abre * 180
      por('--aba-ang', ang)
      por('--abre', abre)   // também desce o envelope, para o arco caber

      // Luz: de frente para quem olha a aba está clara; de lado, escura.
      // Antes dos 90° quem aparece é a frente, depois é o forro.
      por('--aba-luz', ang < 90 ? Math.sin(ang * RAD) * 0.42 : Math.cos((ang - 90) * RAD) * 0.5)

      // A sombra que a aba fechada joga no bolso some logo que ela levanta.
      por('--aba-sombra', 1 - trecho(ang, 0, 55))

      // Passados os 90° troca-se a frente pelo forro, e a aba vai para trás
      // do cartão. Feito por classe, e não por backface-visibility, porque
      // esta última depende de transform-style: preserve-3d — que faz o
      // navegador ignorar o z-index das outras peças do envelope.
      elPalco!.classList.toggle('virou', ang > 90)

      // O lacre sobe e volta: meia onda de seno ao longo da abertura.
      por('--lacre', Math.sin(Math.PI * trecho(p, 0, 0.52)))

      por('--forro', desacelera(trecho(p, 0.3, 0.62)))

      const sobe = comPeso(trecho(p, 0.5, 0.9))
      por('--sobe', sobe)
      // Um balanço mínimo enquanto sobe; papel puxado à mão nunca sai reto.
      por('--carta-giro', Math.sin(sobe * Math.PI) * -1.1)

      por('--l1', desacelera(trecho(p, 0.64, 0.78)))
      por('--l2', desacelera(trecho(p, 0.69, 0.84)))
      por('--l3', desacelera(trecho(p, 0.75, 0.9)))

      por('--inicio', trecho(p, 0, 0.07))
      por('--p', p)
    }

    // Só em desenvolvimento: permite fixar a cena num ponto pelo console
    // (window.__pintar(0.5)) para conferir cada etapa parada.
    if (process.env.NODE_ENV !== 'production') {
      ;(window as unknown as { __pintar?: (p: number) => void }).__pintar = pintar
    }

    const menos = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (menos) {
      // Sem movimento: a cena já aparece aberta e ocupa uma tela só, em vez
      // de obrigar a pessoa a rolar três telas de nada.
      pintar(1)
      elCena.style.height = '100svh'
      return
    }

    let alvo = 0
    let atual = 0
    let quadro = 0

    function medir() {
      const r = elCena!.getBoundingClientRect()
      const curso = r.height - innerHeight
      alvo = curso > 0 ? Math.min(Math.max(-r.top, 0), curso) / curso : 0
    }

    function laco() {
      const falta = alvo - atual
      // 12% do caminho por quadro. Menor = mais mole; maior = mais colado no
      // dedo. Abaixo de 0,0004 a diferença não aparece em tela: encosta no
      // alvo e dorme, para não deixar um laço rodando à toa.
      if (Math.abs(falta) < 0.0004) {
        atual = alvo
        pintar(atual)
        quadro = 0
        return
      }
      atual += falta * 0.12
      pintar(atual)
      quadro = requestAnimationFrame(laco)
    }

    function acordar() {
      medir()
      if (!quadro) quadro = requestAnimationFrame(laco)
    }

    medir()
    atual = alvo
    pintar(atual)

    addEventListener('scroll', acordar, { passive: true })
    addEventListener('resize', acordar, { passive: true })
    return () => {
      cancelAnimationFrame(quadro)
      removeEventListener('scroll', acordar)
      removeEventListener('resize', acordar)
    }
  }, [])

  /** Para quem toca no lacre em vez de arrastar: abre sozinho. */
  function abrir() {
    const r = cena.current?.getBoundingClientRect()
    if (!r) return
    scrollTo({ top: scrollY + r.bottom - innerHeight, behavior: 'smooth' })
  }

  return (
    <div className="cena" ref={cena}>
      <div className="palco" ref={palco}>
        <Galho className="palco__galho palco__galho--a" />
        <Galho className="palco__galho palco__galho--b" />

        <header className="palco__topo">
          <p className="palco__chamada">O casamento de</p>
          <p className="palco__nomes">Ellayne &amp; Lucas Gabriel</p>
        </header>

        <div className="boia">
          <div className="envelope">
            <div className="envelope__dentro" />

            {/* A aba. Frente = papel do envelope; verso = forro com a foto. */}
            <div className="aba">
              <div className="aba__frente">
                <span className="grao" />
                <span className="aba__luz" />
              </div>

              <div className="aba__verso">
                <div className="forro" />
                <div className="forro__fio" />
                <div className="forro__foto">
                  <Image
                    src="/igreja.webp"
                    alt=""
                    fill
                    priority
                    sizes="(max-width: 30rem) 80vw, 22rem"
                  />
                </div>
                <span className="aba__luz aba__luz--verso" />
              </div>
            </div>

            <div className="carta">
              <span className="grao" />
              <div className="carta__dentro">
                <p className="carta__rotulo">Vamos nos casar</p>
                <p className="carta__escrita">20 de março</p>
                <p className="carta__rotulo carta__rotulo--fino">Sábado · 2027 · 14h30</p>
              </div>
              <Ramo className="carta__ramo" />
            </div>

            <Bolso className="envelope__bolso" />
            <span className="envelope__grao grao" />

            <div className="aba__sombra"><i /></div>

            <button className="lacre" type="button" onClick={abrir}>
              <Lacre id="lacre-capa" />
              <span className="lacre__brilho" />
              <span className="oculto-visual">Abrir o convite</span>
            </button>
          </div>
        </div>

        <p className="dica">
          <span>Arraste para abrir</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
               strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 5v14M6 13l6 6 6-6" />
          </svg>
        </p>
      </div>
    </div>
  )
}

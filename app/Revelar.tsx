'use client'

import { useEffect } from 'react'

/**
 * Faz cada bloco marcado com `.revela` entrar quando chega na tela.
 *
 * Usa IntersectionObserver, e não `animation-timeline: view()`, pelo mesmo
 * motivo do envelope: iPhone com iOS um pouco mais antigo não tem a versão
 * em CSS, e lá os cartões ficariam parados — ou pior, invisíveis.
 *
 * O estado escondido só vale quando o <html> tem a classe `js`, posta por um
 * script no <head>. Sem JavaScript, ou se este arquivo falhar ao carregar,
 * o convite aparece inteiro e parado. Um convite que não anima é aceitável;
 * um convite em branco não é.
 */
export default function Revelar() {
  useEffect(() => {
    const blocos = [...document.querySelectorAll<HTMLElement>('.revela')]

    if (!('IntersectionObserver' in window)) {
      blocos.forEach((b) => b.classList.add('visivel'))
      return
    }

    const olho = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue
          e.target.classList.add('visivel')
          olho.unobserve(e.target)   // entra uma vez só; não some ao voltar
        }
      },
      // Dispara um pouco antes de o bloco encostar na borda de baixo, para a
      // pessoa nunca alcançar um cartão ainda invisível.
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
    )

    blocos.forEach((b) => olho.observe(b))
    return () => olho.disconnect()
  }, [])

  return null
}

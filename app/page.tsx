import Image from 'next/image'
import Envelope from './Envelope'
import Contagem from './Contagem'
import Revelar from './Revelar'
import {
  Lacre, Ramo, Coracao, IconeLocal, IconePresenca, IconeTraje, IconeCalendario, Seta,
} from './enfeites'

/* ═══ TROQUE AQUI ═══════════════════════════════════════════════════════════
   Tudo que é informação do casamento mora neste bloco.

   Atenção: a data também aparece escrita no envelope (app/Envelope.tsx) e no
   título do link (app/layout.tsx). Mudou aqui, mude lá.
   ═════════════════════════════════════════════════════════════════════════ */

const NOIVA = 'Ellayne'
const NOIVO = 'Lucas Gabriel'

// Com o fuso -03:00 declarado. Sem ele, quem abrisse de outro estado veria a
// contagem regressiva errada.
const QUANDO = '2027-03-20T17:30:00-03:00'
const DIA = 20
const MES_N = 3            // março
const MES = 'Março'
const ANO = 2027
const SEMANA = 'Sábado'
const HORA = '17h30'

const IGREJA = 'Paróquia Nossa Senhora da Conceição'
const ENDERECO = 'Sen. Carlos Jereissati, Pacatuba — CE, 61800-000'

const CONFIRMAR_ATE = '20 de fevereiro de 2027'
const WHATSAPP_CONFIRMA = '5585988594548'   // para onde vão as confirmações

/* ═════════════════════════════════════════════════════════════════════════ */

const BUSCA = encodeURIComponent(`${IGREJA}, ${ENDERECO}`)
const MAPA_EMBED = `https://www.google.com/maps?q=${BUSCA}&hl=pt-BR&z=16&output=embed`
const MAPA_LINK = `https://www.google.com/maps/search/?api=1&query=${BUSCA}`
const ROTA = `https://www.google.com/maps/dir/?api=1&destination=${BUSCA}`

const CONFIRMA = `https://wa.me/${WHATSAPP_CONFIRMA}?text=${encodeURIComponent(
  `Olá! Confirmo minha presença no casamento de ${NOIVA} e ${NOIVO}. Meu nome é `
)}`

/* O calendário do mês. Em UTC de propósito: é só uma grade de dias, e fazer
   a conta no fuso do servidor arriscaria deslocar a semana inteira. */
const PRIMEIRO = new Date(Date.UTC(ANO, MES_N - 1, 1)).getUTCDay()     // 0 = domingo
const DIAS_NO_MES = new Date(Date.UTC(ANO, MES_N, 0)).getUTCDate()
const GRADE: (number | null)[] = [
  ...Array<null>(PRIMEIRO).fill(null),
  ...Array.from({ length: DIAS_NO_MES }, (_, i) => i + 1),
]

const ATALHOS = [
  { Icone: IconeLocal, nome: 'Como chegar', href: ROTA, externo: true },
  { Icone: IconePresenca, nome: 'Confirmar presença', href: CONFIRMA, externo: true },
  { Icone: IconeTraje, nome: 'Dress code', href: '#traje', externo: false },
]

/** Atraso de entrada de cada linha dentro de um cartão. */
const i = (n: number) => ({ '--i': n }) as React.CSSProperties

export default function Pagina() {
  return (
    <>
      <Revelar />
      <Envelope />

      <main className="folha">
        {/* ── O convite ────────────────────────────────────────────────── */}
        <section className="cartao cartao--a revela">
          <Lacre id="lacre-1" className="cartao__lacre cartao__lacre--dir" />
          <Ramo className="cartao__ramo cartao__ramo--esq" />

          <div className="cartao__papel">
            <p className="versiculo surge" style={i(0)}>
              “O amor tudo sofre, tudo crê, tudo espera, tudo suporta.”
              <cite>1 Coríntios 13:7</cite>
            </p>

            <div className="filete surge" style={i(1)}><span /></div>

            <h1 className="nomes surge" style={i(2)}>
              <span>{NOIVA}</span>
              <span className="e">&amp;</span>
              <span>{NOIVO}</span>
            </h1>

            <p className="texto surge" style={{ ...i(3), marginTop: '1.5rem' }}>
              Convidamos você para celebrar conosco o dia em que os nossos
              caminhos se tornam um só.
            </p>
          </div>
        </section>

        {/* ── O grande dia ─────────────────────────────────────────────── */}
        <section className="cartao cartao--b revela">
          <Ramo className="cartao__ramo cartao__ramo--dir" />

          <div className="cartao__papel">
            <p className="titulo-escrito surge" style={i(0)}>O grande dia</p>

            <div className="data surge" style={i(1)}>
              <span className="data__lado">{SEMANA}</span>
              <span className="data__dia">{DIA}</span>
              <span className="data__lado">{HORA}</span>
            </div>

            <div className="calendario surge" style={i(2)}>
              <p className="calendario__mes">{MES} · {ANO}</p>
              <div className="calendario__grade" aria-hidden="true">
                {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, n) => (
                  <span className="calendario__sem" key={n}>{d}</span>
                ))}
                {GRADE.map((d, n) =>
                  d === DIA ? (
                    <span className="calendario__dia calendario__dia--sim" key={n}>
                      <Coracao />
                      {d}
                    </span>
                  ) : (
                    <span className="calendario__dia" key={n}>{d ?? ''}</span>
                  ),
                )}
              </div>
              <p className="oculto-visual">
                {SEMANA}, {DIA} de {MES.toLowerCase()} de {ANO}, às {HORA}.
              </p>
            </div>

            <div className="filete surge" style={i(3)}><span /></div>

            <p className="rotulo surge" style={{ ...i(4), marginBottom: '0.9rem' }}>Faltam</p>
            <div className="surge" style={i(5)}>
              <Contagem quando={QUANDO} />
            </div>
          </div>
        </section>

        {/* ── Atalhos ──────────────────────────────────────────────────── */}
        <nav className="atalhos revela" aria-label="Atalhos do convite">
          <p className="atalhos__chamada">toque para interagir</p>
          <ul>
            {ATALHOS.map(({ Icone, nome, href, externo }, n) => (
              <li key={nome} className="surge" style={i(n)}>
                <a
                  className="atalho"
                  href={href}
                  {...(externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  <span className="atalho__icone"><Icone /></span>
                  <span className="atalho__nome">{nome}</span>
                  {externo && <span className="oculto-visual">(abre em nova aba)</span>}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* ── Local ────────────────────────────────────────────────────── */}
        <section className="cartao cartao--c revela" id="local">
          <Lacre id="lacre-2" className="cartao__lacre cartao__lacre--esq" />

          <div className="cartao__papel">
            <div className="arco surge" style={i(0)}>
              <Image
                src="/igreja.webp"
                alt={`Fachada da ${IGREJA}, em Pacatuba, ao pôr do sol`}
                width={1064}
                height={1478}
                sizes="(max-width: 30rem) 70vw, 20rem"
              />
            </div>

            <p className="rotulo surge" style={{ ...i(1), marginTop: '1.5rem' }}>Cerimônia</p>
            <h2 className="local__nome surge" style={i(2)}>{IGREJA}</h2>
            <p className="local__endereco surge" style={i(3)}>{ENDERECO}</p>

            <div className="mapa surge" style={i(4)}>
              <iframe
                src={MAPA_EMBED}
                title={`Mapa da ${IGREJA}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>

            <div className="acoes surge" style={i(5)}>
              <a className="botao botao--cheio" href={ROTA} target="_blank" rel="noopener noreferrer">
                <IconeLocal />
                Traçar rota
              </a>
              <a className="botao botao--vazio" href={MAPA_LINK} target="_blank" rel="noopener noreferrer">
                Ver no mapa
                <Seta />
              </a>
            </div>
          </div>
        </section>

        {/* ── Traje ────────────────────────────────────────────────────── */}
        <section className="cartao cartao--barro cartao--a revela" id="traje">
          <div className="cartao__papel">
            <p className="titulo-escrito surge" style={i(0)}>Dress code</p>
            <p className="texto surge" style={i(1)}>
              Traje social. Pedimos, com carinho, que duas cores fiquem
              reservadas:
            </p>

            <ul className="cores surge" style={i(2)}>
              <li>
                <span className="cores__amostra cores__amostra--branco" />
                <span><strong>Branco</strong> para a noiva</span>
              </li>
              <li>
                <span className="cores__amostra cores__amostra--barro" />
                <span><strong>Terracota</strong> para os padrinhos</span>
              </li>
            </ul>
          </div>
        </section>

        {/* ── Confirmação ──────────────────────────────────────────────── */}
        <section className="cartao cartao--b revela">
          <Lacre id="lacre-3" className="cartao__lacre cartao__lacre--centro" />

          <div className="cartao__papel cartao__papel--folga">
            <p className="titulo-escrito surge" style={i(0)}>Confirme sua presença</p>
            <p className="texto surge" style={{ ...i(1), marginBottom: '1.5rem' }}>
              Para organizarmos tudo com carinho, pedimos que confirme até{' '}
              <strong>{CONFIRMAR_ATE}</strong>.
            </p>
            <div className="acoes surge" style={i(2)}>
              <a className="botao botao--cheio" href={CONFIRMA} target="_blank" rel="noopener noreferrer">
                <IconeCalendario />
                Confirmar presença
              </a>
            </div>
          </div>
        </section>

        {/* ── Encerramento ─────────────────────────────────────────────── */}
        <footer className="fim revela">
          <Ramo className="fim__ramo" />
          <p className="fim__escrita">Esperamos por você</p>
          <p className="fim__nota">
            {NOIVA} &amp; {NOIVO} · {DIA} de {MES.toLowerCase()} de {ANO}
          </p>
        </footer>
      </main>
    </>
  )
}

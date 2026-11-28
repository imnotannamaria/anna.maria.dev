"use client"

import { FlaskIcon } from "@phosphor-icons/react"
import { useState, type ReactNode } from "react"
import { Hint } from "@/components/site/hint"
import { PageLabel, Lede } from "@/components/site/page-header"
import type { Sky, SkyReading } from "./sky-data"
import { StickerHolo, StickerLid, StickerSlap } from "./stickers-options"
import { ThingsKnoll, ThingsOrbit, ThingsStories } from "./things-options"
import { WeatherForecast, WeatherSky, WeatherWindow } from "./weather-options"
import { TheBox } from "./the-box"
import "./person-lab.css"

type Option = { id: string; name: string; idea: string; good: string; cost: string }

/** One card's round: the legend (recommendation first), then today's next to the options. */
function Round({
  n,
  title,
  problem,
  pick,
  why,
  options,
  current,
  boards,
  tools,
}: {
  n: string
  title: string
  problem: string
  pick: string
  why: string
  options: Option[]
  current: ReactNode
  boards: ReactNode[]
  tools?: ReactNode
}) {
  return (
    <section className="st-pl-round" id={`round-${n}`}>
      <header className="st-pl-head">
        <span className="st-pl-n text-mono-sm font-mono">{n}</span>
        <h2 className="text-display-md font-serif">{title}</h2>
        <p className="text-body-lg font-sans text-[var(--fg-secondary)]">{problem}</p>
      </header>
      <div className="st-pl-legend">
        <p className="st-pl-pick text-body-md font-sans">
          <strong className="text-mono-sm font-mono">recomendo {pick}</strong> {why}
        </p>
        <ul className="st-pl-options">
          {options.map((option) => (
            <li key={option.id}>
              <span className="st-pl-tag text-mono-sm font-mono">{option.id}</span>
              <div>
                <p className="text-mono-sm m-0 font-mono text-[var(--fg-primary)]">{option.name}</p>
                <p className="text-body-md m-0 font-sans text-[var(--fg-secondary)]">
                  {option.idea}
                </p>
                <p className="text-mono-xs m-0 mt-1 font-mono text-[var(--fg-muted)]">
                  bom em: {option.good} · custa: {option.cost}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      {tools}
      <div className="st-pl-boards">
        <Board label="Hoje">{current}</Board>
        {boards.map((board, i) => (
          <Board key={options[i]?.id} label={`${options[i]?.id} · ${options[i]?.name}`}>
            {board}
          </Board>
        ))}
      </div>
    </section>
  )
}

function Board({ label, children }: { label: string; children: ReactNode }) {
  return (
    <figure className="st-pl-board">
      <figcaption className="text-mono-xs font-mono">{label}</figcaption>
      <div className="st-pl-frame">{children}</div>
    </figure>
  )
}

const SKIES: (Sky | "real")[] = ["real", "clear", "clouds", "rain", "thunder", "fog"]
const TIMES = ["agora", "amanhecer", "meio-dia", "pôr do sol", "noite"] as const
const TIME_AT: Record<(typeof TIMES)[number], number | null> = {
  agora: null,
  amanhecer: 5 * 60 + 20,
  "meio-dia": 12 * 60,
  "pôr do sol": 17 * 60 + 25,
  noite: 22 * 60,
}

export function PersonLab({
  sky,
  current,
}: {
  sky: SkyReading | null
  current: { stickers: ReactNode; things: ReactNode; weather: ReactNode }
}) {
  const [weather, setWeather] = useState<Sky | "real">("real")
  const [time, setTime] = useState<(typeof TIMES)[number]>("agora")
  const preview = { sky: weather === "real" ? null : weather, at: TIME_AT[time] }

  return (
    <article className="st-pl">
      <header className="flex flex-col gap-4">
        <PageLabel icon={<FlaskIcon aria-hidden size={13} weight="bold" />} label="lab · /person" />
        <Lede>
          Os cartões que estavam simples demais, cada um com três caminhos, e um caminho ousado para
          a página inteira.
        </Lede>
        <Hint icon={<FlaskIcon aria-hidden size={13} />}>
          Tudo aqui é de verdade: arraste, passe o mouse, clique. Só existe em dev e some quando
          você escolher.
        </Hint>
        <nav className="st-pl-nav text-mono-sm font-mono" aria-label="rounds">
          <a href="#round-01">01 stickers</a>
          <a href="#round-02">02 everyday things</a>
          <a href="#round-03">03 o tempo</a>
          <a href="#round-04">04 a página inteira: a caixa</a>
        </nav>
      </header>

      <Round
        n="01"
        title="Stickers"
        problem="Hoje são figurinhas soltas num cartão tracejado: dá pra arrastar, mas nada nelas diz que são adesivos. Sem brilho, sem papel, sem o prazer de descolar."
        pick="B"
        why="porque é a que mais parece adesivo de verdade (vinil holográfico que pega a luz quando você mexe) e cada um vira, mostrando o porquê dele no verso. A tampa do Mac (A) é a mais bonita parada; dá pra juntar as duas: holográficos colados na tampa."
        options={[
          {
            id: "A",
            name: "A tampa do Mac",
            idea: "Os adesivos colados na tampa de um notebook de alumínio, onde adesivo mora. Arraste para recolar; no hover o vinil brilha e a ponta levanta.",
            good: "um objeto real, conversa com o Mac do everyday things",
            cost: "a tampa ocupa o cartão todo, menos espaço para os adesivos respirarem",
          },
          {
            id: "B",
            name: "Folha holográfica",
            idea: "Uma cartela de adesivos holográficos: cada um inclina em 3D para o ponteiro, o brilho arco-íris corre por cima, e um clique vira o adesivo e mostra o verso escrito.",
            good: "o efeito “uau”, e o verso dá lugar para a história de cada um",
            cost: "não é mais arrastável; o arco-íris é a única cor fora dos tokens (é o próprio material)",
          },
          {
            id: "C",
            name: "Pode colar",
            idea: "Uma parede vazia: cada clique cola o próximo adesivo onde você clicou, com um tapa (achata e assenta). Eles se acumulam, tortos, como numa porta de banheiro de bar.",
            good: "o mais divertido, cada visita faz uma parede diferente",
            cost: "a parede começa vazia; quem não clica não vê os adesivos",
          },
        ]}
        current={current.stickers}
        boards={[<StickerLid key="a" />, <StickerHolo key="b" />, <StickerSlap key="c" />]}
      />

      <Round
        n="02"
        title="Everyday things"
        problem="Quatro objetos em fila e uma linha de texto que muda no hover. Parado, parece uma vitrine sem ninguém olhando. Você pediu algo que ande sozinho."
        pick="A"
        why="porque é o carrossel automático que você pediu, com um objeto por vez em destaque e a barra de progresso de stories, que todo mundo já sabe ler. B é a ousada: um carrossel que gira como uma bandeja."
        options={[
          {
            id: "A",
            name: "Stories",
            idea: "Um objeto por vez, grande, entrando de lado com mola; quatro barrinhas em cima enchem e passam para o próximo. Pausa no hover, clique nas metades para voltar e avançar.",
            good: "anda sozinho, cada objeto tem o palco e o nome em serifa",
            cost: "só se vê um por vez",
          },
          {
            id: "B",
            name: "A bandeja",
            idea: "Os objetos numa roda que gira devagar em 3D, o da frente maior e nítido, os de trás menores e no escuro. Clique num para trazê-lo para a frente.",
            good: "o mais vivo, e mostra os quatro ao mesmo tempo",
            cost: "mais movimento contínuo na página (para com reduced motion e no hover)",
          },
          {
            id: "C",
            name: "Knolling",
            idea: "Os objetos arrumados em ângulo reto sobre uma base de corte, com linhas que puxam uma etiqueta numerada para cada um. Entram caindo um por um.",
            good: "o mais “objeto real”, lê tudo de uma vez",
            cost: "não anda sozinho depois da entrada",
          },
        ]}
        current={current.things}
        boards={[<ThingsStories key="a" />, <ThingsOrbit key="b" />, <ThingsKnoll key="c" />]}
      />

      <Round
        n="03"
        title="O tempo em Pernambuco"
        problem="Uma foto da praia e a temperatura. Ele lê o tempo de verdade, mas a foto é a mesma de dia, de noite, com sol ou com chuva."
        pick="A"
        why="porque é o que mais diz “agora, lá”: a hora correndo, o sol (ou a lua) no arco do dia, e a foto tingida e com chuva ou nuvens de acordo com o tempo real. B é a ousada: um vidro embaçado que você limpa com o mouse."
        options={[
          {
            id: "A",
            name: "Céu ao vivo",
            idea: "A foto muda com a hora de lá (amanhecer, dia, pôr do sol, noite com estrelas) e com o tempo (chuva caindo, nuvens passando). A hora corre, e um arco mostra onde o sol está entre o nascer e o pôr.",
            good: "nunca é o mesmo cartão duas vezes",
            cost: "mais camadas sobre a foto",
          },
          {
            id: "B",
            name: "A janela",
            idea: "A praia vista por uma janela de vidro embaçado (é Pernambuco, é úmido). Passe o mouse para limpar o vidro; ele embaça de volta devagar. A temperatura está escrita no vidro.",
            good: "a mais tátil, a pessoa brinca",
            cost: "a foto fica escondida até alguém mexer; em celular é com o dedo",
          },
          {
            id: "C",
            name: "Previsão",
            idea: "As próximas doze horas como uma curva de temperatura sobre a foto escurecida, com o ícone de cada hora e a hora de agora em destaque.",
            good: "a mais útil, de longe",
            cost: "a mais “app de tempo”, menos você",
          },
        ]}
        tools={
          <div className="st-pl-tools text-mono-xs font-mono">
            <span>prévia do céu</span>
            {SKIES.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={weather === value}
                onClick={() => setWeather(value)}
              >
                {value === "real" ? "o de agora" : value}
              </button>
            ))}
            <span>hora</span>
            {TIMES.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={time === value}
                onClick={() => setTime(value)}
              >
                {value}
              </button>
            ))}
          </div>
        }
        current={current.weather}
        boards={[
          <WeatherSky key="a" reading={sky} preview={preview} />,
          <WeatherWindow key="b" reading={sky} preview={preview} />,
          <WeatherForecast key="c" reading={sky} preview={preview} />,
        ]}
      />

      <section className="st-pl-round" id="round-04">
        <header className="st-pl-head">
          <span className="st-pl-n text-mono-sm font-mono">04</span>
          <h2 className="text-display-md font-serif">A página inteira: a caixa</h2>
          <p className="text-body-lg font-sans text-[var(--fg-secondary)]">
            A direção ousada, da sua referência: em vez de um bento de cartões, uma caixa de sapato
            vista de cima com as suas coisas dentro. Fotos, adesivos, os objetos, um cartão-postal
            com o tempo, o ingresso da música. Tudo se arrasta, e um clique pega a coisa na mão e
            mostra de perto.
          </p>
        </header>
        <div className="st-pl-legend">
          <p className="st-pl-pick text-body-md font-sans">
            <strong className="text-mono-sm font-mono">minha leitura</strong> é a que mais deixa a
            página com cara de você, e a que mais custa: os cartões ao vivo (playlist, anéis, log)
            viram objetos dentro da caixa, e no celular a caixa vira uma pilha. Dá para começar
            menor: a caixa no lugar do topo da página (foto, frase, rolos), e o bento continua
            embaixo com os cartões novos das rodadas 1 a 3.
          </p>
        </div>
        <TheBox reading={sky} />
      </section>
    </article>
  )
}

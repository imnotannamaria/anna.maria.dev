"use client"

import { FlaskIcon } from "@phosphor-icons/react"
import type { ReactNode } from "react"
import { Hint } from "@/components/site/hint"
import { Lede, PageLabel } from "@/components/site/page-header"
import { Playlist } from "@/components/site/person/playlist"
import { ShelfRack, ShelfSpines, ShelfTower } from "./shelf-options"
import "./playlist-lab.css"

const OPTIONS = [
  {
    id: "A",
    name: "A estante",
    idea: "As 25 músicas como CDs em pé numa prateleira, lombada para fora, cada lombada com uma fatia da capa e o nome escrito de lado. O que toca sai um pouco da prateleira; clique numa lombada para tocar.",
    good: "a cara mais de estante, e cabe a playlist inteira",
    cost: "nome de lado é ruim de ler; as lombadas são finas",
  },
  {
    id: "B",
    name: "O rack de capas",
    idea: "Os CDs de frente, em caixinhas de acrílico num rack de quatro por linha. O que toca abre e o disco sai girando; o rack rola sozinho até ele.",
    good: "as capas são o que mais tem cor e mais diz da música",
    cost: "rola dentro do cartão; vira mais uma grade de imagens",
  },
  {
    id: "C",
    name: "A torre",
    idea: "Uma torre de CDs deitados, lombada para fora, uma por música: a capinha na ponta, o nome e o artista lidos na horizontal, o ano no fim. O que toca desliza para fora da torre.",
    good: "lê tudo sem entortar o pescoço, e o cartão alto e estreito é o formato de uma torre",
    cost: "menos capa à mostra que B",
  },
]

function Board({ label, children }: { label: string; children: ReactNode }) {
  return (
    <figure className="st-dl-board">
      <figcaption className="text-mono-xs font-mono">{label}</figcaption>
      <div className="st-dl-frame">{children}</div>
    </figure>
  )
}

export function PlaylistLab() {
  return (
    <article className="st-dl">
      <header className="flex flex-col gap-4">
        <PageLabel
          icon={<FlaskIcon aria-hidden size={13} weight="bold" />}
          label="lab · playlist"
        />
        <Lede>
          O cartão da playlist como uma estante de CDs: o que toca em cima, a playlist inteira
          embaixo, usando o espaço que hoje fica vazio.
        </Lede>
        <Hint icon={<FlaskIcon aria-hidden size={13} />}>
          Os quatro tocam a mesma música: clique num CD em qualquer um. Cada quadro tem o tamanho do
          cartão no bento.
        </Hint>
      </header>
      <div className="st-dl-legend">
        <p className="text-body-md m-0 font-sans text-[var(--fg-secondary)]">
          <strong className="text-mono-sm font-mono text-[var(--fg-brand-text)] uppercase">
            recomendo C
          </strong>{" "}
          porque o cartão é alto e estreito, que é o formato de uma torre de CDs: as 25 músicas
          cabem uma embaixo da outra, e o nome se lê na horizontal. A estante (A) é a mais bonita de
          longe, mas o nome de lado numa lombada de 24px é difícil de ler.
        </p>
        <ul className="st-dl-options">
          {OPTIONS.map((option) => (
            <li key={option.id}>
              <span className="st-dl-tag text-mono-sm font-mono">{option.id}</span>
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
      <div className="st-dl-boards">
        <Board label="Hoje">
          <Playlist />
        </Board>
        <Board label="A · a estante">
          <ShelfSpines />
        </Board>
        <Board label="B · o rack de capas">
          <ShelfRack />
        </Board>
        <Board label="C · a torre">
          <ShelfTower />
        </Board>
      </div>
    </article>
  )
}

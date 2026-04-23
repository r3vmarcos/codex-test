import { useMemo, useState } from 'react'

const BINGO_COLUMNS = {
  B: [1, 15],
  I: [16, 30],
  N: [31, 45],
  G: [46, 60],
  O: [61, 75],
}

const getRandomUniqueNumbers = (min, max, count) => {
  const pool = Array.from({ length: max - min + 1 }, (_, i) => i + min)
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, count).sort((a, b) => a - b)
}

const createCard = () => {
  const columns = Object.entries(BINGO_COLUMNS).map(([letter, [min, max]]) => ({
    letter,
    values: getRandomUniqueNumbers(min, max, 5),
  }))

  const grid = Array.from({ length: 5 }, (_, row) =>
    columns.map((col) => col.values[row]),
  )
  grid[2][2] = 'LIVRE'

  return grid
}

function PlayerCard() {
  const [card, setCard] = useState(() => createCard())
  const [marked, setMarked] = useState(() => new Set(['2-2']))

  const resetCard = () => {
    setCard(createCard())
    setMarked(new Set(['2-2']))
  }

  const toggleMarked = (row, col) => {
    const key = `${row}-${col}`
    setMarked((prev) => {
      const next = new Set(prev)
      if (next.has(key)) {
        next.delete(key)
      } else {
        next.add(key)
      }
      return next
    })
  }

  return (
    <section className="rounded-2xl border border-indigo-500/40 bg-slate-900 p-6 shadow-lg shadow-indigo-950/60">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold text-indigo-300">Cartela do Jogador</h2>
        <button
          type="button"
          className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
          onClick={resetCard}
        >
          Nova cartela
        </button>
      </div>

      <div className="grid grid-cols-5 gap-2 text-center">
        {['B', 'I', 'N', 'G', 'O'].map((letter) => (
          <div key={letter} className="rounded-md bg-indigo-700 py-2 font-bold">
            {letter}
          </div>
        ))}

        {card.map((row, rowIndex) =>
          row.map((value, colIndex) => {
            const key = `${rowIndex}-${colIndex}`
            const isMarked = marked.has(key)
            const isFree = value === 'LIVRE'

            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleMarked(rowIndex, colIndex)}
                className={`aspect-square rounded-md border text-sm font-semibold transition ${
                  isMarked
                    ? 'border-emerald-300 bg-emerald-500/25 text-emerald-200'
                    : 'border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700'
                } ${isFree ? 'text-xs' : ''}`}
              >
                {value}
              </button>
            )
          }),
        )}
      </div>
    </section>
  )
}

function CallerDraw() {
  const [drawn, setDrawn] = useState([])

  const available = useMemo(
    () => Array.from({ length: 75 }, (_, i) => i + 1).filter((n) => !drawn.includes(n)),
    [drawn],
  )

  const drawNumber = () => {
    if (!available.length) return
    const random = available[Math.floor(Math.random() * available.length)]
    setDrawn((prev) => [random, ...prev])
  }

  const resetDraw = () => setDrawn([])

  const last = drawn[0]

  return (
    <section className="rounded-2xl border border-fuchsia-500/40 bg-slate-900 p-6 shadow-lg shadow-fuchsia-950/60">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold text-fuchsia-300">Sorteio do Sorteador</h2>
        <button
          type="button"
          onClick={resetDraw}
          className="rounded-lg bg-fuchsia-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-fuchsia-500"
        >
          Reiniciar sorteio
        </button>
      </div>

      <div className="mb-4 flex items-center gap-4">
        <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-fuchsia-400 bg-fuchsia-500/20 text-2xl font-black text-fuchsia-200">
          {last ?? '--'}
        </div>
        <div>
          <p className="text-sm text-slate-400">Último número</p>
          <p className="text-lg font-semibold text-slate-100">
            {last ? `Bola ${last}` : 'Clique para começar'}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={drawNumber}
        disabled={!available.length}
        className="mb-4 w-full rounded-lg bg-fuchsia-600 px-4 py-3 font-bold text-white transition hover:bg-fuchsia-500 disabled:cursor-not-allowed disabled:bg-slate-700"
      >
        {available.length ? 'Sortear próximo número' : 'Todos os números sorteados'}
      </button>

      <div>
        <p className="mb-2 text-sm text-slate-400">Números sorteados ({drawn.length})</p>
        <div className="max-h-36 overflow-auto rounded-lg border border-slate-700 bg-slate-800 p-2">
          <div className="flex flex-wrap gap-2">
            {drawn.length ? (
              drawn.map((n) => (
                <span
                  key={n}
                  className="rounded-md bg-fuchsia-500/20 px-2 py-1 text-sm font-semibold text-fuchsia-100"
                >
                  {n}
                </span>
              ))
            ) : (
              <span className="text-sm text-slate-400">Nenhum número sorteado ainda.</span>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 p-6 text-slate-100">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-black tracking-tight text-white md:text-4xl">Bingo App</h1>
          <p className="mt-2 text-slate-300">
            Interface separada para o <strong>jogador</strong> e para o <strong>sorteador</strong>.
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          <PlayerCard />
          <CallerDraw />
        </div>
      </div>
    </main>
  )
}

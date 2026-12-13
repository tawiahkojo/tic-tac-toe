import { useEffect, useState } from 'react'

const STORAGE_KEY = 'tic-tac-toe-records'
const EMPTY_BOARD = Array(9).fill(null)
const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

const EMPTY_RECORDS = { xWins: 0, oWins: 0, draws: 0, history: [] }

function readRecords() {
  try {
    const savedRecords = localStorage.getItem(STORAGE_KEY)
    if (!savedRecords) return EMPTY_RECORDS

    const records = JSON.parse(savedRecords)
    if (
      Number.isInteger(records.xWins) &&
      Number.isInteger(records.oWins) &&
      Number.isInteger(records.draws) &&
      Array.isArray(records.history)
    ) {
      return records
    }
  } catch (error) {
    console.error('Unable to load saved game records:', error)
  }

  return EMPTY_RECORDS
}

function App() {
  const [board, setBoard] = useState(EMPTY_BOARD)
  const [currentPlayer, setCurrentPlayer] = useState('X')
  const [winner, setWinner] = useState(null)
  const [winningLine, setWinningLine] = useState([])
  const [records, setRecords] = useState(readRecords)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
    } catch (error) {
      console.error('Unable to save game records:', error)
    }
  }, [records])

  function finishGame(result, nextBoard) {
    setWinner(result)
    setRecords((previousRecords) => {
      const historyItem = {
        id: `${Date.now()}-${previousRecords.history.length}`,
        result,
        playedAt: new Date().toISOString(),
      }

      return {
        ...previousRecords,
        xWins: previousRecords.xWins + (result === 'X' ? 1 : 0),
        oWins: previousRecords.oWins + (result === 'O' ? 1 : 0),
        draws: previousRecords.draws + (result === 'draw' ? 1 : 0),
        history: [historyItem, ...previousRecords.history].slice(0, 6),
      }
    })

    if (result !== 'draw') {
      const line = WINNING_LINES.find(([first, second, third]) =>
        [first, second, third].every((index) => nextBoard[index] === result),
      )
      setWinningLine(line ?? [])
    }
  }

  function handleCellClick(index) {
    if (board[index] || winner) return

    const nextBoard = [...board]
    nextBoard[index] = currentPlayer
    setBoard(nextBoard)

    const hasWinner = WINNING_LINES.some(([first, second, third]) =>
      [first, second, third].every((cell) => nextBoard[cell] === currentPlayer),
    )

    if (hasWinner) {
      finishGame(currentPlayer, nextBoard)
    } else if (nextBoard.every(Boolean)) {
      finishGame('draw', nextBoard)
    } else {
      setCurrentPlayer(currentPlayer === 'X' ? 'O' : 'X')
    }
  }

  function startNewRound() {
    setBoard([...EMPTY_BOARD])
    setCurrentPlayer('X')
    setWinner(null)
    setWinningLine([])
  }

  function resetRecords() {
    setRecords(EMPTY_RECORDS)
  }

  const statusText = winner
    ? winner === 'draw'
      ? "It's a draw!"
      : `Player ${winner} takes the round!`
    : `Player ${currentPlayer}'s turn`

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand" aria-label="Gridline">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </span>
          <span>gridline<span className="brand-period">.</span></span>
        </div>
        <div className="mode-label">
          <span className="mode-dot" />
          LOCAL MULTIPLAYER
        </div>
      </header>

      <section className="intro">
        <p className="eyebrow">THE CLASSIC, REIMAGINED</p>
        <h1>Make your <span>move.</span></h1>
        <p className="intro-copy">SITSO i created this app out of love for you.</p>
      </section>

      <section className="game-layout" aria-label="Tic-tac-toe game">
        <div className="game-card">
          <div className="game-card-header">
            <div className="round-label">
              <span className="round-number">01</span>
              <span>NEW ROUND</span>
            </div>
            <div className={`turn-indicator ${winner ? 'is-finished' : ''}`} aria-live="polite">
              {!winner && <span className={`turn-mark mark-${currentPlayer.toLowerCase()}`}>{currentPlayer}</span>}
              <span>{statusText}</span>
            </div>
          </div>

          <div className="board" role="grid" aria-label="Tic-tac-toe board">
            {board.map((cell, index) => {
              const isWinningCell = winningLine.includes(index)
              return (
                <button
                  className={`cell ${cell ? `cell-${cell.toLowerCase()}` : ''} ${isWinningCell ? 'winning-cell' : ''}`}
                  key={index}
                  type="button"
                  role="gridcell"
                  aria-label={`Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}${cell ? `, ${cell}` : ', empty'}`}
                  disabled={Boolean(cell || winner)}
                  onClick={() => handleCellClick(index)}
                >
                  {cell && <span>{cell}</span>}
                </button>
              )
            })}
          </div>

          <div className="game-card-footer">
            <div className="player-key">
              <span className="key-mark key-x">X</span>
              <span>PLAYER ONE</span>
            </div>
            <span className="versus">VS</span>
            <div className="player-key">
              <span className="key-mark key-o">O</span>
              <span>PLAYER TWO</span>
            </div>
          </div>
          <button className="new-round-button" type="button" onClick={startNewRound}>
            <span aria-hidden="true">↻</span>
            {winner ? 'Play again' : 'Start a new round'}
          </button>
        </div>

        <aside className="records-card" aria-label="Game records">
          <div className="records-heading">
            <div>
              <p className="eyebrow">YOUR HEAD-TO-HEAD</p>
              <h2>Scoreboard</h2>
            </div>
            <span className="records-icon" aria-hidden="true">↗</span>
          </div>

          <div className="score-list">
            <div className="score-row">
              <span className="score-player"><span className="score-mark score-x">X</span>Player one</span>
              <strong>{records.xWins}</strong>
            </div>
            <div className="score-row">
              <span className="score-player"><span className="score-mark score-o">O</span>Player two</span>
              <strong>{records.oWins}</strong>
            </div>
            <div className="score-row draws-row">
              <span className="score-player"><span className="draw-mark">=</span>Draws</span>
              <strong>{records.draws}</strong>
            </div>
          </div>

          <div className="history-section">
            <div className="history-heading">
              <h3>Recent games</h3>
              <span>{records.history.length.toString().padStart(2, '0')}</span>
            </div>
            {records.history.length > 0 ? (
              <ol className="history-list">
                {records.history.map((game) => (
                  <li className="history-item" key={game.id}>
                    <span className={`history-result ${game.result === 'draw' ? 'history-draw' : `history-${game.result.toLowerCase()}`}`}>
                      {game.result === 'draw' ? '=' : game.result}
                    </span>
                    <span className="history-description">
                      {game.result === 'draw' ? 'Even match' : `Player ${game.result} won`}
                    </span>
                    <time dateTime={game.playedAt}>
                      {new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(game.playedAt))}
                    </time>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="empty-history">Your matches will show up here.</p>
            )}
          </div>

          <button className="reset-button" type="button" onClick={resetRecords} disabled={!records.xWins && !records.oWins && !records.draws}>
            Reset records
          </button>
          <p className="save-note"><span aria-hidden="true">●</span> Records saved on this device</p>
        </aside>
      </section>

      <footer className="page-footer">
        <span>GOOD GAMES, GOOD COMPANY.</span>
        <span>EST. EVERYWHERE <span className="footer-star">✳</span></span>
      </footer>
    </main>
  )
}

export default App

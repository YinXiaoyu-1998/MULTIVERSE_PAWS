import {
  Component,
  StrictMode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { createRoot } from 'react-dom/client'
import { BookHeart, Volume2, VolumeX } from 'lucide-react'
import { sky } from './art/scenery'
import { PackSound } from './sound'
import { Pack } from './Pack'
import { Album, Deck } from './Deck'
import { cards, draw, type Card } from './game'
import { RoundButton, ActionButton, useReducedMotion } from './ui'
import './ui/styles.css'
import './style.css'
import './deck.css'

class GameBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <main>
        <ActionButton onClick={() => location.reload()}>画面加载失败，点击重试</ActionButton>
      </main>
    ) : (
      this.props.children
    )
  }
}

function Background() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const target = canvas.current!
    function resize() {
      const background = sky(window.innerWidth, window.innerHeight)
      target.width = background.width
      target.height = background.height
      target.getContext('2d')!.drawImage(background, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])
  return (
    <div className="sky" aria-hidden>
      <canvas ref={canvas} />
      {[
        [10, 42, 19],
        [26, 24, 28],
        [38, 15, 14],
        [17, 66, 15],
        [70, 32, 15],
        [82, 19, 25],
        [88, 59, 23],
        [31, 69, 22],
        [69, 67, 30],
        [62, 14, 18],
        [73, 43, 22],
        [28, 48, 16],
      ].map(([x, y, r], i) => (
        <i
          key={x}
          className={i % 3 === 1 ? 'gold' : ''}
          style={{ left: x + '%', top: y + '%', width: r, animationDelay: -i * 0.53 + 's' }}
        />
      ))}
    </div>
  )
}

function Logo() {
  return (
    <div className="brand">
      <svg viewBox="0 0 36 32" aria-hidden shapeRendering="crispEdges">
        <path
          fill="#262658"
          d="M3 11V4h5v2h3v2h2V7h8v1h2V6h3V4h5v9h2v3h2v9h-2v3h-4v2H6v-2H2v-3H0v-9h2v-5z"
        />
        <path
          fill="#fff8ef"
          d="M5 7h2v2h3v2h4V9h6v2h4V9h3V7h2v7h2v3h2v7h-2v2h-3v2H7v-2H4v-2H2v-7h2v-4h1z"
        />
        <path fill="#ffa73d" d="M4 16v-3h1V7h2v2h3v2h4V9h4v4h-2v2h-3v2H4zM27 9V7h2v6h-5V9z" />
        <path fill="#fe909b" d="M6 10h2v2h2v2H6zM5 22h5v2H5zM25 22h5v2h-5z" />
        <path fill="#292451" d="M9 17h3v5H9zM23 17h3v5h-3zM16 20h3v2h2v2h-2v-1h-3v1h-2v-2h2z" />
        <path fill="#ffcb36" d="M16 0h2v3h3v2h-3v3h-2V5h-3V3h3z" />
      </svg>
      <h1>星爪卡社</h1>
    </div>
  )
}

type Save = { owned: number[]; likes: number[]; muted: boolean }
const saveKey = 'star-paws:collection:v1'
function read(): Save {
  const empty = { owned: [], likes: [], muted: false }
  try {
    const val = JSON.parse(localStorage.getItem(saveKey) ?? 'null')
    if (!Array.isArray(val?.owned) || !Array.isArray(val?.likes)) return empty
    return { ...empty, ...val }
  } catch {
    return empty
  }
}

function App() {
  const [set, choose] = useState(0)
  const [pack, setPack] = useState<Card[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [album, showAlbum] = useState(false)
  const [save, update] = useState<Save>(read)
  const [sound] = useState(() => new PackSound())
  const reduced = useReducedMotion()
  useEffect(() => {
    sound.setEnabled(!save.muted)
    try {
      localStorage.setItem(saveKey, JSON.stringify(save))
    } catch {
      /* Session only. */
    }
  }, [save, sound])
  useEffect(() => {
    // Avoid closing the context on the StrictMode setup probe.
    const onExit = (event: PageTransitionEvent) => {
      if (!event.persisted) sound.dispose()
    }
    window.addEventListener('pagehide', onExit)
    return () => window.removeEventListener('pagehide', onExit)
  }, [sound])
  function mute() {
    sound.unlock()
    sound.setEnabled(save.muted)
    sound.play('switch')
    update({ ...save, muted: !save.muted })
  }
  function open() {
    const result = draw(set)
    setPack(result)
    setBusy(false)
    update((prev) => ({ ...prev, owned: [...new Set([...prev.owned, ...result.map((c) => c.id)])] }))
  }
  function like(id: number) {
    sound.unlock()
    sound.play('like')
    update((prev) => ({
      ...prev,
      likes: prev.likes.includes(id) ? prev.likes.filter((n) => n !== id) : [...prev.likes, id],
    }))
  }
  return (
    <main className={pack ? 'browsing' : ''}>
      <Background />
      <header>
        <Logo />
        <div className="tools">
          <button
            disabled={busy}
            className="sp-control sp-pill book"
            onClick={() => {
              sound.unlock()
              sound.play('switch')
              showAlbum(true)
            }}
          >
            <BookHeart />
            卡册
            <span>
              {save.owned.length}/{cards.length}
            </span>
          </button>
          <RoundButton
            title={save.muted ? '开启音效' : '关闭音效'}
            aria-label={save.muted ? '开启音效' : '关闭音效'}
            onClick={mute}
          >
            {save.muted ? <VolumeX /> : <Volume2 />}
          </RoundButton>
        </div>
      </header>
      {pack ? (
        <Deck
          cards={pack}
          likes={save.likes}
          like={like}
          done={() => setPack(null)}
          reduced={reduced}
          sound={sound}
        />
      ) : (
        <Pack
          set={set}
          choose={choose}
          sound={sound}
          onStart={() => setBusy(true)}
          onOpen={open}
          reduced={reduced}
        />
      )}
      {album && (
        <Album
          owned={save.owned}
          likes={save.likes}
          like={like}
          set={set}
          sound={sound}
          close={() => showAlbum(false)}
        />
      )}
    </main>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GameBoundary>
      <App />
    </GameBoundary>
  </StrictMode>,
)

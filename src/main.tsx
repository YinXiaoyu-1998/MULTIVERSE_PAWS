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
import { RoundButton, ActionButton, useReducedMotion, PawMark, Wordmark, gameName } from './ui'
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
    <h1 className="brand" aria-label={gameName}>
      <PawMark />
      <Wordmark />
    </h1>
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
  const pending = useRef<Card[] | null>(null)
  const [burst, setBurst] = useState<'normal' | 'gold' | null>(null)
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
  function start() {
    // Only a committed tear rolls the pack. The animation and reveal use this same draw.
    const result = draw(set)
    pending.current = result
    setBurst(result.some((card) => card.rank === 'SSR') ? 'gold' : 'normal')
  }
  function open() {
    const result = pending.current
    if (!result) return
    pending.current = null
    setPack(result)
    setBurst(null)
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
            disabled={!!burst}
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
          onStart={start}
          goldBurst={burst === 'gold'}
          onOpen={open}
          reduced={reduced}
        />
      )}
      {album && (
        <Album
          owned={save.owned}
          likes={save.likes}
          like={like}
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

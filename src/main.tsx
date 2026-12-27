import { Component, StrictMode, useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { BookHeart, Volume2, VolumeX } from 'lucide-react'
import { sky } from './art/scenery'
import { PackSound } from './sound'
import { Pack } from './Pack'
import { Album, Deck } from './Deck'
import { cards, draw, hasGoldBurst, type Card } from './game'
import { readCollection, writeCollection } from './collection'
import { NightSky, RoundButton, ActionButton, useReducedMotion, PawMark, Wordmark, gameName } from './ui'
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

function Logo() {
  return (
    <h1 className="brand" aria-label={gameName}>
      <PawMark />
      <Wordmark />
    </h1>
  )
}

function App() {
  const [set, choose] = useState(0)
  const [pack, setPack] = useState<Card[] | null>(null)
  const pending = useRef<Card[] | null>(null)
  const [burst, setBurst] = useState<'normal' | 'gold' | null>(null)
  const [album, showAlbum] = useState(false)
  const [save, update] = useState(readCollection)
  const [sound] = useState(() => new PackSound())
  const reduced = useReducedMotion()
  useEffect(() => {
    sound.setEnabled(!save.muted)
    writeCollection(save)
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
    setBurst(hasGoldBurst(result) ? 'gold' : 'normal')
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
      <NightSky draw={sky} />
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

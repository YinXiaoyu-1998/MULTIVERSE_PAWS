import { Component, StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { Play } from './Play'
import { ActionButton } from './ui'
import './ui/styles.css'
import './style.css'
import './deck.css'
import './lobby.css'
import './marketPage.css'
import './honors.css'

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

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GameBoundary>
      <Play />
    </GameBoundary>
  </StrictMode>,
)

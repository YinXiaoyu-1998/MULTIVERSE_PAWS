import { createRoot } from 'react-dom/client'
import { Gallery } from './examples'
import './ui/styles.css'
import './examples.css'

createRoot(document.getElementById('examples')!).render(<Gallery />)

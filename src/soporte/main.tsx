import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import Soporte from './Soporte'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Soporte />
  </StrictMode>
)

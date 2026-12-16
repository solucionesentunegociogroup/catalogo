import { StrictMode, Suspense, lazy } from 'react'
import './index.css'
import App from './App'
import { SiFalla } from './Caido'
import { montar } from './montar'

// El administrador (`#admin`) se carga aparte: los clientes no lo descargan.
const Admin = lazy(() => import('./admin/Admin'))
const esAdmin = (): boolean => location.hash === '#admin'

function Raiz() {
  return esAdmin() ? (
    <Suspense fallback={null}>
      <Admin />
    </Suspense>
  ) : (
    <App />
  )
}

// Entrar o salir de `#admin` cambia de página completa.
let antes = esAdmin()
window.addEventListener('hashchange', () => {
  if (esAdmin() !== antes) {
    antes = esAdmin()
    location.reload()
  }
})

montar(
  <StrictMode>
    <SiFalla>
      <Raiz />
    </SiFalla>
  </StrictMode>
)

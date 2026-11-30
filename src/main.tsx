import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/nunito'
import './index.css'
import App from './App.tsx'

// GitHub Pages serves 404.html (a copy of index.html) for /luke/N deep links,
// so the router just needs to know the base path.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)

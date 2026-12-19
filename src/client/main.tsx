import { createRoot } from 'react-dom/client'

const root = createRoot(document.getElementById('root')!)
if (location.pathname.replace(/\/$/, '') === '/controller') {
  void import('./controller/Controller').then(({ Controller }) =>
    root.render(<Controller />),
  )
} else {
  void import('./display/main').then(({ Display }) => root.render(<Display />))
}

import { useState } from 'react'
import NotesPage from './pages/NotesPage'
import './App.css'

function App() {
  const [isDark, setIsDark] = useState(false)

  return (
    <div className={`app-shell${isDark ? ' theme-dark' : ''}`}>
      <NotesPage
        isDark={isDark}
        onThemeToggle={() => setIsDark((currentTheme) => !currentTheme)}
      />
    </div>
  )
}

export default App

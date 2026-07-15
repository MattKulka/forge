import { useEffect, useState } from 'react'
import { Scene } from './three/Scene'
import { isWebGLAvailable } from './three/webglSupport'
import { ConfigPanel } from './ui/ConfigPanel'
import { WebGLFallback } from './ui/WebGLFallback'
import { useConfigurator } from './store/useConfigurator'

/** Applies the current theme to `<html>` (Tailwind `dark` class) and persists it. */
function useApplyTheme() {
  const theme = useConfigurator((s) => s.theme)
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
    try {
      window.localStorage.setItem('forge-theme', theme)
    } catch {
      // Ignore storage access errors (private mode, disabled cookies).
    }
  }, [theme])
}

function App() {
  useApplyTheme()
  // Detect WebGL once, before mounting the Canvas, so an unsupported browser
  // gets a graceful fallback instead of a crash.
  const [webglSupported] = useState(isWebGLAvailable)

  return (
    <main className="relative h-full w-full overflow-hidden bg-zinc-100 dark:bg-[#0a0a0b]">
      {webglSupported ? (
        <>
          <Scene />
          <ConfigPanel />
        </>
      ) : (
        <WebGLFallback />
      )}
    </main>
  )
}

export default App

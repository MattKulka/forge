import { Scene } from './three/Scene'
import { ConfigPanel } from './ui/ConfigPanel'

function App() {
  return (
    <main className="relative h-full w-full overflow-hidden">
      <Scene />
      <ConfigPanel />
    </main>
  )
}

export default App

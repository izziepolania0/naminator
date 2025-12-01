import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <h1 className='text-4xl'>The Naminator</h1>
      <p className="text-lg">
        The premiere name combining app!
      </p>
    </>
  )
}

export default App

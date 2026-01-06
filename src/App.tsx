import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { initialize } from '@microsoft/power-apps/app'
import Home from './Home'
import CreateFeedingEntry from './CreateFeedingEntry'
import UpdateFeedingEntry from './UpdateFeedingEntry'
import './App.css'

function App() {
  const [isInitialized, setIsInitialized] = useState(false)
  const [error, setError] = useState<string>('')

  // Initialize Power Apps SDK
  useEffect(() => {
    const init = async () => {
      try {
        console.log('Initializing Power Apps SDK...')
        await initialize()
        console.log('Power Apps SDK initialized successfully')
        setIsInitialized(true)
      } catch (err) {
        console.error('Failed to initialize Power Apps SDK:', err)
        setError('Failed to initialize Power Apps SDK')
      }
    }

    init()
  }, [])

  if (error) {
    return (
      <>
        <h1>Error</h1>
        <p>{error}</p>
      </>
    )
  }

  if (!isInitialized) {
    return (
      <>
        <h1>Initializing...</h1>
        <p>Loading Power Apps SDK...</p>
      </>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<Home isInitialized={isInitialized} />} />
      <Route path="/create" element={<CreateFeedingEntry />} />
      <Route path="/edit/:id" element={<UpdateFeedingEntry />} />
    </Routes>
  )
}

export default App

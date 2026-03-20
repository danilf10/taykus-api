import { useState } from 'react'
import Chat from './components/Chat'
import './App.css'

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>🎾 Reservas de Pádel</h1>
        <p>Chatea con nuestro asistente para reservar tu cancha</p>
      </header>
      <Chat />
    </div>
  )
}

export default App

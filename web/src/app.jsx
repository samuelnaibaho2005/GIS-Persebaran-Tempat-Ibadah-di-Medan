import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import MapPage from './MapPage'
import LandingPage from './LandingPage'

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/map" element={<MapPage />} />
      </Routes>
    </Router>
  )
}
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import './App.css'
import BookReservation from './pages/BookReservation'
import ManageReservation from './pages/ManageReservation'
import Waitlist from'./pages/Waitlist'

function App() {
    return (
        <BrowserRouter>
            <Navbar />

            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/book" element={<BookReservation />} />
                <Route path="/manage" element={<ManageReservation />} />
                <Route path="/waitlist" element={<Waitlist />} />
            </Routes>
        </BrowserRouter>
    )
}

export default App
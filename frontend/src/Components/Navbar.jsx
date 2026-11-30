import { Link } from 'react-router-dom'

function Navbar() {
    return (
        <nav className="navbar">
            <h2> El Caballo Prime Steakhouse </h2>

            <div className="nav-links">
                <Link to="/">Home</Link>
                <Link to="/book">Reserve Your Table</Link>
                <Link to="/manage">Manage Reservation</Link>
                <Link to="/waitlist">Join Our Waitlist</Link>
                <a href="http://localhost:8080/staff.html">
                    Staff Dashboard
                </a>
            </div>
            </nav>
                )
}

export default Navbar
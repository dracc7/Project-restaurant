import { Link } from 'react-router-dom'

function Waitlist() {
    return (
        <main className="coming-soon">
            <span className="coming-soon-label">COMING SOON</span>

            <h1>Join Our Waitlist</h1>

            <p>
                Wait list is coming soon!
                with this feature you'll be able to join our waitlist
                and receive updates when your table is ready.
            </p>

            <Link to="/book" className="btn">
                Book a Reservation Instead
            </Link>
        </main>
    )
}

export default Waitlist
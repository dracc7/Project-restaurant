import {Link} from 'react-router-dom'

function Home() { 
return (
    <main className="home">
    <h1>Great food. Great company. Your table awaits!</h1>
<p>
    Reserve a table, manage your reservation, or join our waitlist -all in one place!
</p>

<div className="home-actions">
    <Link to="/book" className="btn">
    Book a Reservation
    </Link>
    
    <Link to="/manage" className="btn">
    Manage Existing Reservation
        </Link>
    
    <Link to="/waitlist" className="btn">
    Join our Waitlist
    </Link>

    </div>
    </main>
    )
}

export default Home
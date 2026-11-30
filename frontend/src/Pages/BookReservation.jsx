import { useState } from 'react'
function BookReservation(){
    const[formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        partySize: 1,
        startTime: '',
        seatingPreference: 'INDOOR'
    })

    const [reservation, setReservation] = useState(null)
    const [error, setError] = useState('')

    function handleChange(event) {
        const { name, value } = event.target

        setFormData(previous => ({
            ...previous,
            [name]: name === 'partySize' ? Number(value) : value
        }))
    }

    async function handleSubmit(event) {
        event.preventDefault()
        setError('')
        setReservation(null)
        try {
            const response = await fetch('/api/reservations',{
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
        },
                body: JSON.stringify(formData)
    })
    const data = await response.json()

    if (!response.ok) {
        throw new Error(
            data.detail || data.message || 'unable to create reservation'
        )
    }
    setReservation(data)
} catch (err) {
    setError(err.message)
    }
}
        
    return(
        <main className="reservation-page">
            <h1>Reserve your table</h1>

            <form className="reservation-form" onSubmit={handleSubmit}>

                <label> Full Name</label>
                <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required />

                    <label>PhoneNumber</label>
                <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required />

                <label>Email Address</label>
                <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required />

                <label>Party Size</label>
                <input
                    type="number"
                    name="partySize"
                    min="1"
                    max="12"
                    value={formData.partySize}
                    onChange={handleChange}
                    required />

                <label>Date and Time</label>
                <input
                    type="datetime-local"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleChange}
                    required />

                <label>Seating Preference</label>
                <select
                    name="seatingPreference"
                    value={formData.seatingPreference}
                    onChange={handleChange}
                >
                    <option value="INDOOR">Indoor</option>
                    <option value="OUTDOOR">Outdoor</option>
                </select>

                <button type="submit" className="btn">
                    Confirm Reservation
                </button>

            </form>
            {error && (
                <p style={{ color: 'red' }}>{error}</p>
            )}
            {reservation && (
                <div className="confirmation">
                    <h2>Reservation Confirmed</h2>
                    <p>Confirmation Code: {reservation.confirmationCode}</p>
                    <p>Customer: {reservation.customerName}</p>
                    <p>Party Size: {reservation.partySize}</p>
                    <p>Table Number: {reservation.tableNumber}</p>
                    <p>Status: {reservation.status}</p>
                </div>
            ) }
        </main>
)

}

export default BookReservation

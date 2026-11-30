import { useState } from 'react'

function ManageReservation() {
    const [confirmationCode, setConfirmationCode] = useState('')
    const [reservation, setReservation] = useState(null)
    const [error, setError] = useState('')
    const [editing, setEditing] = useState(false)

    const [editData, setEditData] = useState({
        name: '',
        phone: '',
        email: '',
        partySize: 1,
        startTime: '',
        seatingPreference: 'INDOOR'
    })

    async function handleSearch(event) {
        event.preventDefault()

        setError('')
        setReservation(null)
        setEditing(false)

        try {
            const response = await fetch(
                `/api/reservations/${encodeURIComponent(confirmationCode.trim())}`
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.detail ||
                    data.message ||
                    'Unable to find reservation'
                )

            }

            setReservation(data)
        } catch (err) {
            setError(err.message)
        }
    }
    async function handleCancel() {
        const confirmed = window.confirm(
            'Are you sure you want to cancel your reservation?'
        )
        if (!confirmed) {
            return
        }
        setError('')

        try {
            const response = await fetch(
                `/api/reservations/${encodeURIComponent(reservation.confirmationCode)}`,
                {
                    method: 'DELETE'
                }
            )

            const data = await response.json()
            console.log(response.status)
            console.log(data)

            if (!response.ok) {
                throw new Error(
                    data.detail ||
                    data.message ||
                    'Unable to cancel reservation'
                )

            }

            setReservation(data)
            setEditing(false)
        } catch (err) {
            setError(err.message)
        }
    }
    function handleEdit() {
        setError('')

        setEditData({
            name: reservation.customerName,
            phone: '',
            email: '',
            partySize: reservation.partySize,
            startTime: reservation.startTime.slice(0, 16),
            seatingPreference: reservation.seatingPreference
        })
        setEditing(true)
    }

    function handleEditChange(event) {
        const {name,value } = event.target

        setEditData(previous => ({
            ...previous,
            [name]: name === 'partySize'? Number(value) : value
        }))
    }
   async function handleModify(event) {
       event.preventDefault()
        setError('')

       try {
           const response = await fetch(
               `/api/reservations/${encodeURIComponent(reservation.confirmationCode)}`,
               {
                   method: 'PUT',
                   headers: {
                       'Content-Type':'application/json'
                   },
                   body: JSON.stringify(editData)
               }
           )

           const data = await response.json()
        
           if (!response.ok) {
               throw new Error(
                   data.detail ||
                   data.message ||
                   'Unable to modify reservation'
               )

           }

           setReservation(data)
           setEditing(false)

       } catch (err) {
           setError(err.message)
       }
        
    }

    return (
        <main className="reservation-page">
            <h1> Manage Your Reservation</h1>
            <form className="reservation-form" onSubmit={handleSearch}>
                <label>Confirmation Code</label>
                <input
                    type="text"
                    value={confirmationCode}
                    onChange={event =>
                        setConfirmationCode(event.target.value)}
                    placeholder="Enter your confirmation code"
                    required />
                <button type="submit" className="btn">
                Find Reservation
                </button>
            </form>
            {error && (
                <p style={{ color: 'red' }}>{error}</p>
            )}
            {reservation && (
                <div className="confirmation">
                    <h2>Reservation Details</h2>
                    <p>Confirmation Code: {reservation.confirmationCode}</p>
                    <p>Customer: {reservation.customerName}</p>
                    <p>Party Size: {reservation.partySize}</p>
                    <p>Date and Time: {reservation.startTime}</p>
                    <p>Seating Preference: {reservation.seatingPreference}</p>
                    <p>Table Number: {reservation.tableNumber}</p>
                    <p>Status: {reservation.status}</p>
                    {reservation.status === 'BOOKED' && (
                        <button
                            type="button"
                            className="btn"
                            onClick={handleEdit}
                        >
                            Modify Reservation
                        </button>
                    )}
                    {reservation.status === 'BOOKED' && (
                        <button
                            type="button"
                            className="cancel-btn"
                            onClick={handleCancel}
                        >
                        Cancel Reservation
                        </button>
                    )}
                </div>
            )}
            {editing && reservation && reservation.status === 'BOOKED' && (
                <form className="reservation-form" onSubmit={handleModify}>
                    <h2>Modify Your Reservation</h2>
                    <label>Party Size</label>
                    <input 
                        type="number"
                        name="partySize"
                        min="1"
                        max="12"
                        value={editData.partySize}
                        onChange={handleEditChange}
                        required />

                    <label>Date and Time</label>
                    <input
                        type="datetime-local"
                        name="startTime"
                        value={editData.startTime}
                        onChange={handleEditChange}
                        required />

                    <label>Seating Preference</label>
                    <select
                        name="seatingPreference"
                        value={editData.seatingPreference}
                        onChange={handleEditChange}
                    >
                        <option value="INDOOR">Indoor</option>
                        <option value="OUTDOOR">Outdoor</option>
                    </select>

                    <button type="submit" className="btn">
                        Save Changes
                    </button>

                    <button
                        type="button"
                        className="cancel-btn"
                        onClick={() => setEditing(false)}
                    > Discard Changes

                    </button>

                </form>
            )}

        </main>
    )
}

export default ManageReservation
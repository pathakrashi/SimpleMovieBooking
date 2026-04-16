console.log("JS FILE LOADED");

const seatContainer = document.getElementById('seatContainer');
const selectedSeatsText = document.getElementById('selectedSeats');

let selectedSeats = [];

// Seat list
const seats = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4'];

// Create seats UI
seats.forEach(seat => {
    const div = document.createElement('div');
    div.className = 'seat';
    div.innerText = seat;

    div.onclick = () => {
        div.classList.toggle('selected');

        if (selectedSeats.includes(seat)) {
            selectedSeats = selectedSeats.filter(s => s !== seat);
        } else {
            selectedSeats.push(seat);
        }

        selectedSeatsText.innerText = selectedSeats.join(', ');
    };

    seatContainer.appendChild(div);
});


// ✅ BOOK TICKET FUNCTION
window.bookTicket = async function() {
    console.log("BOOK BUTTON CLICKED");

    const movie_name = document.getElementById('movie').value;
    const customer_name = document.getElementById('customer').value;
    const screen = document.getElementById('screenSelect').value;

    if (!movie_name || !customer_name || !screen) {
        alert('Please fill all details');
        return;
    }

    if (selectedSeats.length === 0) {
        alert('Please select at least one seat');
        return;
    }

    try {
        console.log("Before fetch");

        const response = await fetch('http://localhost:3000/book', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                movie_name,
                customer_name,
                screen,
                seats: selectedSeats.join(',')
            })
        });

        console.log("After fetch");

        const result = await response.json();
        console.log("Saved to DB:", result);

        // Save for confirmation page
        localStorage.setItem('ticketData', JSON.stringify({
            movie: movie_name,
            customer: customer_name,
            screen: screen,
            seats: selectedSeats.join(', ')
        }));

        // Redirect after delay
        setTimeout(() => {
            window.location.href = 'confirmation.html';
        }, 500);

    } catch (error) {
        console.log("ERROR:", error);
        alert('Booking failed. Make sure server is running');
    }
};


// ✅ LOAD BOOKINGS (for bookings.html)
async function loadBookings() {
    try {
        const res = await fetch('http://localhost:3000/bookings');
        const data = await res.json();

        let output = '';

        if (data.length === 0) {
            output = "<p>No bookings yet.</p>";
        } else {
            data.forEach(b => {
                output += `
                    <div style="background:#fff;padding:10px;margin:10px 0;border-radius:8px;">
                        <b>🎬 ${b.movie_name}</b><br>
                        👤 ${b.customer_name}<br>
                        🖥️ ${b.screen || 'N/A'}<br>
                        💺 ${b.seats}<br>
                        <button onclick="deleteBooking(${b.id})">Cancel</button>
                    </div>
                `;
            });
        }

        const bookingDiv = document.getElementById('bookingList');
        if (bookingDiv) {
            bookingDiv.innerHTML = output;
        }

    } catch (err) {
        console.log("Error loading bookings", err);
    }
}


// ✅ DELETE BOOKING
async function deleteBooking(id) {
    await fetch(`http://localhost:3000/delete/${id}`, {
        method: 'DELETE'
    });

    loadBookings();
}


// Run loadBookings only if bookings page
if (document.getElementById('bookingList')) {
    loadBookings();
}
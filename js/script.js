
// Welcome Message
console.log("Welcome to Gold Cinema!");

// Theme Button
const themeBtn = document.getElementById("themeBtn");

if (themeBtn) {
    themeBtn.addEventListener("click", function() {
        document.body.classList.toggle("light-theme");

        themeBtn.textContent =
            document.body.classList.contains("light-theme")
                ? "Dark Theme"
                : "Light Theme";
    });
}


// Movie Search
const searchInput = document.getElementById("movieSearch");
const searchBtn = document.getElementById("searchBtn");

if (searchInput && searchBtn) {

    function searchMovies() {
        const searchValue = searchInput.value.toLowerCase().trim();
        const movieCards = document.querySelectorAll(".movie-card");
        const noResults = document.getElementById("noResults");

        movieCards.forEach(function(card) {
            const movieName = card.querySelector("h3").textContent.toLowerCase();

            if (movieName.includes(searchValue)) {
                card.style.display = "block";
            } else {
                card.style.display = "none";
            }
        });

        const visibleMovies = document.querySelectorAll(
            ".movie-card:not([style*='display: none'])"
        );

        if (noResults) {
            noResults.style.display =
                visibleMovies.length === 0 ? "block" : "none";
        }
    }

    searchBtn.addEventListener("click", searchMovies);
    searchInput.addEventListener("input", searchMovies);
}


// Booking Price Calculation
const ticketInput = document.getElementById("tickets");
const totalPrice = document.getElementById("totalPrice");
const ticketPriceText = document.querySelector(".price-box p span");
const hallSelect = document.getElementById("hall");

function calculateBookingPrice() {

    if (!ticketInput || !totalPrice || !hallSelect) return;

    const numberOfTickets = Number(ticketInput.value);
    const selectedHall = hallSelect.options[hallSelect.selectedIndex];
    const ticketPrice = Number(selectedHall.dataset.price);

    if (numberOfTickets < 1 || numberOfTickets > 10) {
        totalPrice.textContent = "Invalid Number";
        return;
    }

    if (!ticketPrice) {
        totalPrice.textContent = "Choose a Hall";
        return;
    }

    const total = numberOfTickets * ticketPrice;

    ticketPriceText.textContent = ticketPrice + " EGP";
    totalPrice.textContent = total + " EGP";
}

if (ticketInput && hallSelect) {
    ticketInput.addEventListener("input", calculateBookingPrice);
    hallSelect.addEventListener("change", calculateBookingPrice);
}

// DYNAMIC DATE SELECTION
const dateSelect = document.getElementById("date");

if (dateSelect) {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const currentDay = today.getDate();

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    dateSelect.innerHTML = '<option value="">Choose a Date</option>';

    for (let day = currentDay; day <= daysInMonth; day++) {
        const option = document.createElement("option");

        option.value =
            year + "-" +
            String(month + 1).padStart(2, "0") + "-" +
            String(day).padStart(2, "0");

        option.textContent = new Date(year, month, day).toLocaleDateString(
            "en-GB",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );

        dateSelect.appendChild(option);
    }
}


// SEAT SELECTION
const seats = document.querySelectorAll(".seat");
const selectedSeatsText = document.getElementById("selectedSeats");

let selectedSeats = [];
let bookedSeats = [];
let currentBookingKey = "";

const movieSelect = document.getElementById("movie");
const timeSelect = document.getElementById("time");


// Load seats for selected movie, date and time
function updateBookedSeats() {

    if (!movieSelect || !dateSelect || !timeSelect) {
        return;
    }

    const movie = movieSelect.value;
    const date = dateSelect.value;
    const time = timeSelect.value;

    selectedSeats = [];

    if (selectedSeatsText) {
        selectedSeatsText.textContent = "None";
    }

    if (ticketInput) {
        ticketInput.value = 1;
        ticketInput.dispatchEvent(new Event("input"));
    }

    seats.forEach(function(seat) {
        seat.classList.remove("selected");
        seat.classList.remove("booked");
        seat.disabled = false;
    });

    // Wait until all selections are made
    if (!movie || !date || !time) {
        currentBookingKey = "";
        bookedSeats = [];
        return;
    }

    currentBookingKey = "booked_" + movie + "_" + date + "_" + time;

    bookedSeats = JSON.parse(
        localStorage.getItem(currentBookingKey)
    ) || [];

    seats.forEach(function(seat) {
        if (bookedSeats.includes(seat.textContent.trim())) {
            seat.classList.add("booked");
            seat.disabled = true;
        }
    });
}


// Listen for selection changes
if (movieSelect && dateSelect && timeSelect) {
    movieSelect.addEventListener("change", updateBookedSeats);
    dateSelect.addEventListener("change", updateBookedSeats);
    timeSelect.addEventListener("change", updateBookedSeats);
}


// Select and unselect seats
seats.forEach(function(seat) {

    seat.addEventListener("click", function() {

        if (!currentBookingKey) {
            alert("Please select a movie, date and time first!");
            return;
        }

        if (seat.classList.contains("booked")) {
            return;
        }

        const seatNumber = seat.textContent.trim();

        if (selectedSeats.includes(seatNumber)) {

            selectedSeats = selectedSeats.filter(function(number) {
                return number !== seatNumber;
            });

            seat.classList.remove("selected");

        } else {

            if (selectedSeats.length >= 10) {
                alert("You can select a maximum of 10 seats!");
                return;
            }

            selectedSeats.push(seatNumber);
            seat.classList.add("selected");
        }

        if (selectedSeatsText) {
            selectedSeatsText.textContent =
                selectedSeats.length > 0
                    ? selectedSeats.join(", ")
                    : "None";
        }

        if (ticketInput) {
            ticketInput.value = selectedSeats.length || 1;
            ticketInput.dispatchEvent(new Event("input"));
        }
    });
});


// CONFIRM BOOKING
const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {

    bookingForm.addEventListener("submit", function(event) {

        event.preventDefault();

        if (!currentBookingKey) {
            alert("Please select a movie, date and time!");
            return;
        }

        if (selectedSeats.length === 0) {
            alert("Please select at least one seat!");
            return;
        }

        const answer = confirm(
            "Are you sure you want to confirm this booking?"
        );

        if (!answer) {
            return;
        }

        const movie = movieSelect.value;
        const date = dateSelect.value;
        const time = timeSelect.value;
        const tickets = selectedSeats.length;

        const customerName =
            document.getElementById("customerName").value;

        const email =
            document.getElementById("email").value;

       const selectedHall =
    hallSelect.options[hallSelect.selectedIndex];

const ticketPrice = Number(selectedHall.dataset.price);

const total = tickets * ticketPrice;

        const confirmation =
            document.getElementById("confirmationMessage");

        // Show booking confirmation
        confirmation.innerHTML = `
            <h3>Booking Confirmed!</h3>
            <p><strong>Name:</strong> ${customerName}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Movie:</strong> ${movie}</p>
            <p><strong>Date:</strong> ${date}</p>
            <p><strong>Time:</strong> ${time}</p>
            <p><strong>Tickets:</strong> ${tickets}</p>
            <p><strong>Seats:</strong> ${selectedSeats.join(", ")}</p>
            <p><strong>Total Price:</strong> ${total} EGP</p>
        `;
// Generate Electronic Ticket

const bookingNumber = Date.now().toString().slice(-8);

// Save Booking Data
const bookingData = {
    bookingNumber: bookingNumber,
    customerName: customerName,
    email: email,
    movie: movie,
    hall: selectedHall.value,
    date: date,
    time: time,
    seats: selectedSeats,
    tickets: tickets,
    total: total
};

localStorage.setItem(
    "goldCinemaBooking",
    JSON.stringify(bookingData)
);

const electronicTicket = document.getElementById("electronicTicket");
const ticketDetails = document.getElementById("ticketDetails");

ticketDetails.innerHTML = `
    <p><strong>Booking Number:</strong> ${bookingNumber}</p>
    <p><strong>Customer:</strong> ${customerName}</p>
    <p><strong>Email:</strong> ${email}</p>
    <p><strong>Movie:</strong> ${movie}</p>
    <p><strong>Date:</strong> ${date}</p>
    <p><strong>Time:</strong> ${time}</p>
    <p><strong>Seats:</strong> ${selectedSeats.join(", ")}</p>
    <p><strong>Tickets:</strong> ${tickets}</p>
    <p><strong>Total:</strong> ${total} EGP</p>
`;

electronicTicket.style.display = "block";
        // Save seats for this specific show
        bookedSeats = [
            ...new Set([...bookedSeats, ...selectedSeats])
        ];

        localStorage.setItem(
            currentBookingKey,
            JSON.stringify(bookedSeats)
        );

        // Refresh seat display
        updateBookedSeats();

        confirmation.style.display = "block";

    });
}
// Print Electronic Ticket

const printTicketBtn = document.getElementById("printTicket");

if (printTicketBtn) {
    printTicketBtn.addEventListener("click", function() {
        window.print();
    });
}

// Kids Movies Category Filter

const categoryButtons = document.querySelectorAll(".category-btn");
const kidsMovies = document.querySelectorAll(".kids-page .movie-card");

categoryButtons.forEach(button => {
    button.addEventListener("click", function () {

        const selectedCategory = this.dataset.category;

        categoryButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        kidsMovies.forEach(movie => {
            const movieCategories = movie.dataset.category;

            if (
                selectedCategory === "all" ||
                movieCategories.includes(selectedCategory)
            ) {
                movie.style.display = "block";
            } else {
                movie.style.display = "none";
            }
        });

    });
});

// Receive Showtime Data from Showtimes Page

const bookingParams = new URLSearchParams(window.location.search);

if (movieSelect && dateSelect && timeSelect) {

    const selectedMovie = bookingParams.get("movie");
    const selectedDate = bookingParams.get("date");
    const selectedTime = bookingParams.get("time");

    if (selectedMovie) {
        movieSelect.value = selectedMovie;
        movieSelect.dispatchEvent(new Event("change"));
    }

    if (selectedDate) {
        dateSelect.value = selectedDate;
        dateSelect.dispatchEvent(new Event("change"));
    }

    if (selectedTime) {
        timeSelect.value = selectedTime;
        timeSelect.dispatchEvent(new Event("change"));
    }
}

// DISPLAY SAVED TICKET

const ticketDisplay = document.getElementById("ticketDisplay");

if (ticketDisplay) {

    const savedBooking = localStorage.getItem("goldCinemaBooking");

    if (savedBooking) {

        const booking = JSON.parse(savedBooking);

        ticketDisplay.innerHTML = `
            <div class="ticket-card">
                <h2>GOLD CINEMA</h2>
                <h3>Electronic Movie Ticket</h3>

                <p><strong>Booking Number:</strong> ${booking.bookingNumber}</p>
                <p><strong>Customer:</strong> ${booking.customerName}</p>
                <p><strong>Movie:</strong> ${booking.movie}</p>
                <p><strong>Hall:</strong> ${booking.hall}</p>
                <p><strong>Date:</strong> ${booking.date}</p>
                <p><strong>Time:</strong> ${booking.time}</p>
                <p><strong>Seats:</strong> ${booking.seats.join(", ")}</p>
                <p><strong>Tickets:</strong> ${booking.tickets}</p>
                <p><strong>Total Price:</strong> ${booking.total} EGP</p>

                <button onclick="window.print()">Print Ticket</button>
            </div>
        `;

    }

}

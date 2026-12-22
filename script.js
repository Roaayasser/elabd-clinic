// ===================================
// 1. Select Elements
// ===================================

const bookingButtons = document.querySelectorAll('a[href="#booking"]');
const bookingSection = document.querySelector("#booking");
const bookingForm = document.querySelector("#bookingForm");

const timeField = document.querySelector("#timeField");
const timeOptions = document.querySelector("#timeOptions");
const timeSelect = document.querySelector("#bookingTime");

const successMessage = document.querySelector("#successMessage");

let calendar;


// ===================================
// 2. Open Booking Form
// ===================================

bookingButtons.forEach(function(button) {

    button.addEventListener("click", function(event) {

        event.preventDefault();

        // Reset the form after a previous successful booking
        if (successMessage.style.display === "block") {

            bookingForm.reset();

            bookingForm.style.display = "";
            successMessage.style.display = "none";

            timeOptions.innerHTML = "";
            timeSelect.value = "";
            timeField.style.display = "none";

            calendar.clear();

        }

        bookingSection.classList.add("show");

    });

});


// ===================================
// 3. Close Booking Form
// ===================================

function closeBooking() {
    bookingSection.classList.remove("show");
}

function closeBookingBtn() {
    closeBooking();
}


// Close when clicking outside

bookingSection.addEventListener("click", function(event) {

    if (event.target === bookingSection) {
        closeBooking();
    }

});


// ===================================
// 4. Error Messages
// ===================================

function clearError(fieldId) {

    const oldError = document.querySelector(
        `[data-error-for="${fieldId}"]`
    );

    if (oldError) {
        oldError.remove();
    }

}


function showError(message, fieldId) {

    clearError(fieldId);

    const error = document.createElement("span");

    error.classList.add("field-error");
    error.dataset.errorFor = fieldId;
    error.textContent = message;

    if (fieldId === "bookingTime") {

        timeOptions.insertAdjacentElement("afterend", error);

    } else {

        const input = document.querySelector("#" + fieldId);
        input.insertAdjacentElement("afterend", error);

    }

}


// ===================================
// 5. Generate Time Slots
// ===================================

function generateTimeSlots() {

    timeOptions.innerHTML = "";
    timeSelect.value = "";

    // Get saved bookings
    let bookings = JSON.parse(
        localStorage.getItem("clinicBookings") || "[]"
    );

    const selectedDate = document.querySelector("#bookingDate").value;

    for (let minutes = 18 * 60; minutes < 22 * 60; minutes += 15) {

        let hours = Math.floor(minutes / 60);
        let mins = minutes % 60;

        let displayHours = hours % 12 || 12;

        let time =
            String(displayHours).padStart(2, "0") + ":" +
            String(mins).padStart(2, "0") + " مساءً";

        let button = document.createElement("button");

        button.type = "button";
        button.classList.add("time-slot");
        button.textContent = time;
        button.dataset.time = time;

        // Check if this slot is already booked
        let isBooked = bookings.some(function(booking) {

            return booking.date === selectedDate &&
                   booking.time === time;

        });

        if (isBooked) {

            button.disabled = true;
            button.classList.add("booked");

        } else {

            button.addEventListener("click", function() {

                document.querySelectorAll(".time-slot").forEach(function(slot) {
                    slot.classList.remove("selected");
                    slot.style.backgroundColor = "";
                    slot.style.color = "";
                    slot.style.borderColor = "";
                });

                button.classList.add("selected");

                button.style.backgroundColor = "#526b5c";
                button.style.color = "white";
                button.style.borderColor = "#526b5c";

                timeSelect.value = button.dataset.time;

                clearError("bookingTime");

            });

        }

        timeOptions.appendChild(button);

    }

}


// ===================================
// 6. Calendar
// ===================================

calendar = flatpickr("#bookingDate", {

    locale: "ar",
    minDate: "today",
    dateFormat: "Y-m-d",

    onReady: function(selectedDates, dateStr, instance) {

        instance.l10n.firstDayOfWeek = 6;
        instance.redraw();

    },

    disable: [
        function(date) {

            return ![0, 2, 4].includes(date.getDay());

        }
    ],

    onChange: function(selectedDates) {

        timeOptions.innerHTML = "";
        timeSelect.value = "";

        clearError("bookingTime");
        clearError("bookingDate");

        if (selectedDates.length > 0) {

            timeField.style.display = "block";

            generateTimeSlots();

        } else {

            timeField.style.display = "none";

        }

    }

});


// ===================================
// 7. Validation Fields
// ===================================

const fields = [

    {
        id: "patientName",
        message: "من فضلك أدخل الاسم بالكامل"
    },

    {
        id: "patientAge",
        message: "من فضلك أدخل السن"
    },

    {
        id: "patientPhone",
        message: "من فضلك أدخل رقم الهاتف"
    },

    {
        id: "bookingDate",
        message: "من فضلك اختار تاريخ الكشف"
    },

    {
        id: "bookingTime",
        message: "من فضلك اختار موعد الكشف"
    }

];


// Remove error when user starts correcting

fields.forEach(function(field) {

    const input = document.querySelector("#" + field.id);

    input.addEventListener("input", function() {

        clearError(field.id);

    });

});


// ===================================
// 8. Submit Booking Form
// ===================================

bookingForm.addEventListener("submit", function(event) {

    event.preventDefault();

    // Remove previous errors

    document.querySelectorAll(".field-error").forEach(function(error) {
        error.remove();
    });


    // Check required fields

    for (let field of fields) {

        const input = document.querySelector("#" + field.id);

        if (!input.value.trim()) {

            showError(field.message, field.id);

            if (field.id === "bookingTime") {

                timeOptions.querySelector(".time-slot:not(:disabled)")?.focus();

            } else {

                input.focus();

            }

            return;

        }

    }


    // Get booking information

    const selectedDate = document.querySelector("#bookingDate").value;
    const selectedTime = timeSelect.value;


    // Get saved bookings

    let bookings = JSON.parse(
        localStorage.getItem("clinicBookings") || "[]"
    );


    // Check if appointment is already booked

    let alreadyBooked = bookings.some(function(booking) {

        return booking.date === selectedDate &&
               booking.time === selectedTime;

    });


    if (alreadyBooked) {

        showError(
            "هذا الموعد محجوز بالفعل، اختار موعدًا آخر",
            "bookingTime"
        );

        generateTimeSlots();

        return;

    }


    // Save new booking

    const newBooking = {

        name: document.querySelector("#patientName").value.trim(),

        age: document.querySelector("#patientAge").value,

        phone: document.querySelector("#patientPhone").value.trim(),

        date: selectedDate,

        time: selectedTime

    };


    bookings.push(newBooking);

    localStorage.setItem(
        "clinicBookings",
        JSON.stringify(bookings)
    );


    // Show success message

    document.querySelector("#successDate").textContent = selectedDate;

    document.querySelector("#successTime").textContent = selectedTime;

    bookingForm.style.display = "none";

    successMessage.style.display = "block";

});
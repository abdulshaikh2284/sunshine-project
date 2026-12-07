const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

app.use(cors());
app.use(express.json());

// =====================================
// MONGODB CONNECTION
// =====================================

// Render par MONGODB_URI environment variable use hoga.
// Local computer par localhost database use hoga.
const MONGODB_URI =
    process.env.MONGODB_URI ||
    "mongodb://127.0.0.1:27017/sunshine_hospital";


// =====================================
// DOCTOR SCHEMA
// =====================================

const doctorSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    specialization: {
        type: String,
        required: true
    }
});

const Doctor = mongoose.model("Doctor", doctorSchema);


// =====================================
// APPOINTMENT SCHEMA
// =====================================

const appointmentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    department: {
        type: String,
        required: true
    },
    date: {
        type: String,
        required: true
    },
    message: {
        type: String,
        default: ""
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Appointment = mongoose.model(
    "Appointment",
    appointmentSchema
);


// =====================================
// HOME API
// =====================================

app.get("/", (req, res) => {
    res.send("Sunshine Hospital Backend Running Successfully!");
});


// =====================================
// GET ALL DOCTORS
// =====================================

app.get("/api/doctors", async (req, res) => {
    try {
        const doctors = await Doctor.find();

        res.status(200).json(doctors);

    } catch (error) {
        console.error("Doctors Fetch Error:", error.message);

        res.status(500).json({
            message: "Doctors fetch nahi ho paaye."
        });
    }
});


// =====================================
// ADD NEW DOCTOR
// =====================================

app.post("/api/doctors", async (req, res) => {
    try {
        const doctor = new Doctor({
            name: req.body.name,
            specialization: req.body.specialization
        });

        const savedDoctor = await doctor.save();

        res.status(201).json({
            message: "Doctor database mein save ho gaya!",
            doctor: savedDoctor
        });

    } catch (error) {
        res.status(400).json({
            message: "Doctor save nahi hua.",
            error: error.message
        });
    }
});


// =====================================
// SAVE APPOINTMENT
// =====================================

app.post("/api/appointments", async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            department,
            date,
            message
        } = req.body;

        if (!name || !email || !phone || !department || !date) {
            return res.status(400).json({
                message: "Please fill all required fields."
            });
        }

        if (!/^[0-9]{10}$/.test(phone.trim())) {
            return res.status(400).json({
                message: "Please enter a valid 10-digit phone number."
            });
        }

        const appointment = new Appointment({
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            department,
            date,
            message: message || ""
        });

        const savedAppointment = await appointment.save();

        res.status(201).json({
            message: "Appointment booked successfully!",
            appointmentId: savedAppointment._id
        });

    } catch (error) {
        console.error("Appointment Save Error:", error.message);

        res.status(500).json({
            message: "Appointment save nahi hui. Please try again."
        });
    }
});


// =====================================
// GET ALL APPOINTMENTS FOR ADMIN
// =====================================

app.get("/api/appointments", async (req, res) => {
    try {
        const appointments = await Appointment.find()
            .sort({ createdAt: -1 });

        res.status(200).json(appointments);

    } catch (error) {
        console.error("Appointments Fetch Error:", error.message);

        res.status(500).json({
            message: "Appointments fetch nahi ho paayi.",
            error: error.message
        });
    }
});


// =====================================
// START SERVER
// =====================================

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        await mongoose.connect(MONGODB_URI);

        console.log("MongoDB Connected Successfully!");

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("MongoDB Connection Error:", error.message);
        process.exit(1);
    }
}

startServer();
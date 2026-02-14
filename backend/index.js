// index.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const connectToDatabase = require("./connection");
const { User, Course, Enrollment } = require("./models");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// =========================
// POST API - Add User (Instructor)
// =========================
app.post("/api/users", async (req, res) => {
    try {
        const user = new User(req.body);
        await user.save();
        res.status(201).json(user);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// =========================
// POST API - Add Course
// =========================
app.post("/api/courses", async (req, res) => {
    try {
        const course = new Course(req.body);
        await course.save();
        res.status(201).json(course);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// =========================
// POST API - Add Enrollment
// =========================
app.post("/api/enrollments", async (req, res) => {
    try {
        const enrollment = new Enrollment(req.body);
        await enrollment.save();
        res.status(201).json(enrollment);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// =========================
// GET API - Instructor Summary
// =========================
app.get("/api/v1/analytics/instructor-summary/:instructorId", async (req, res) => {
    try {
        const instructorId = new mongoose.Types.ObjectId(req.params.instructorId);

        const instructor = await User.findById(instructorId);
        if (!instructor) return res.status(404).json({ error: "Instructor not found" });
        const instructorName = instructor.name;

        const courses = await Course.find({ instructorId });
        const courseIds = courses.map(c => c._id);

        const enrollments = await Enrollment.find({ courseId: { $in: courseIds } });

        const totalStudents = enrollments.length;

        const ratings = enrollments.map(e => e.rating).filter(r => r != null);
        const averageCourseRating = ratings.length > 0
            ? (ratings.reduce((sum, r) => sum + r, 0) / ratings.length).toFixed(1)
            : 0;

        let topCourse = "";
        let maxStudents = 0;
        courses.forEach(course => {
            const count = enrollments.filter(e => e.courseId.toString() === course._id.toString()).length;
            if (count > maxStudents) {
                maxStudents = count;
                topCourse = course.title;
            }
        });

        let totalGross = 0;
        courses.forEach(course => {
            const count = enrollments.filter(e => e.courseId.toString() === course._id.toString()).length;
            totalGross += count * course.price;
        });
        const platformFee = totalGross * 0.1;
        const netTakeHome = totalGross - platformFee;

        res.json({
            instructorName,
            totalStudents,
            averageCourseRating: parseFloat(averageCourseRating),
            topPerformingCourse: topCourse,
            revenue: {
                totalGross,
                platformFee,
                netTakeHome
            }
        });

    } catch (err) {
        console.error("Instructor Summary Error:", err);
        res.status(500).json({ error: err.message });
    }
});


// =========================
// Connect to MongoDB and Start Server
// =========================
connectToDatabase()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    })
    .catch(err => {
        console.error("Failed to connect to MongoDB:", err);
    });

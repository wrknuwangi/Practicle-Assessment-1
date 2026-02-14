const mongoose = require("mongoose");

const User = mongoose.model("User", new mongoose.Schema({
    name: String,
    email: String,
    bio: String
}));

const Course = mongoose.model("Course", new mongoose.Schema({
    title: String,
    instructorId: mongoose.Schema.Types.ObjectId,
    price: Number,
    category: String
}));

const Enrollment = mongoose.model("Enrollment", new mongoose.Schema({
    studentId: mongoose.Schema.Types.ObjectId,
    courseId: mongoose.Schema.Types.ObjectId,
    progress: Number,
    rating: Number,
    enrollmentDate: Date
}));

module.exports = { User, Course, Enrollment };

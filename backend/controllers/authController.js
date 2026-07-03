const jwt = require("jsonwebtoken");
const User = require("../models/User");

const generateToken = (user) => {
    return jwt.sign(
        { id: user._id, username: user.username, admin: user.admin },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );
};

// POST /api/auth/register
exports.register = async (req, res) => {
    try {
        const { username, password, admin } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: "Username and password are required" });
        }

        const existing = await User.findOne({ username });
        if (existing) {
            return res.status(400).json({ message: "Username already taken" });
        }

        const user = await User.create({ username, password, admin: !!admin });
        const token = generateToken(user);

        res.status(201).json({
            message: "User registered successfully",
            token,
            user: { id: user._id, username: user.username, admin: user.admin },
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ message: "Validation error", details: error.message });
        }
        res.status(500).json({ message: error.message || "Server error" });
    }
};

// POST /api/auth/login
exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: "Username and password are required" });
        }

        const user = await User.findOne({ username });
        if (!user) {
            return res.status(401).json({ message: "Invalid username or password" });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid username or password" });
        }

        const token = generateToken(user);

        res.status(200).json({
            message: "Login successful",
            token,
            user: { id: user._id, username: user.username, admin: user.admin },
        });
    } catch (error) {
        res.status(500).json({ message: error.message || "Server error" });
    }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
    res.status(200).json({ user: req.user });
};

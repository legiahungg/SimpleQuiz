const User = require("../models/User");

// GET /api/users  (Admin only)
exports.getUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password");
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: error.message || "Server error" });
    }
};

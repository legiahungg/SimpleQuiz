const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
    {
        text: {
            type: String,
            required: [true, "Question text is required"],
            trim: true,
        },
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        options: {
            type: [String],
            required: true,
            validate: {
                validator: (v) => Array.isArray(v) && v.length >= 2,
                message: "At least 2 options are required",
            },
        },
        keywords: {
            type: [String],
            default: [],
        },
        correctAnswerIndex: {
            type: Number,
            required: [true, "correctAnswerIndex is required"],
        },
    },
    { timestamps: true }
);

// Pre-save hook for validation that works with findByIdAndUpdate
questionSchema.pre("save", function (next) {
    if (
        this.correctAnswerIndex < 0 ||
        this.correctAnswerIndex >= this.options.length
    ) {
        return next(
            new Error(
                `correctAnswerIndex must be between 0 and ${this.options.length - 1}`
            )
        );
    }
    next();
});

// Pre-findByIdAndUpdate hook for validation
questionSchema.pre("findByIdAndUpdate", function (next) {
    const update = this.getUpdate();
    if (
        update.correctAnswerIndex !== undefined &&
        update.options !== undefined
    ) {
        if (
            update.correctAnswerIndex < 0 ||
            update.correctAnswerIndex >= update.options.length
        ) {
            return next(
                new Error(
                    `correctAnswerIndex must be between 0 and ${update.options.length - 1}`
                )
            );
        }
    }
    next();
});

module.exports = mongoose.model("Question", questionSchema);

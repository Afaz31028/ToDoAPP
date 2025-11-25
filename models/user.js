
const mongoose = require('mongoose');
mongoose.connect("mongodb://127.0.0.1:27017/todoapp1");
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    birthday: {
        type: Date
    },
    address: {
        type: String
    },
    tasks: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "task"
        }
    ]
});

module.exports = mongoose.model("user", userSchema);

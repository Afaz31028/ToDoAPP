
const express = require('express');
const app = express();
const path = require('path');
const mongoose = require('mongoose');
const taskModel = require('./models/task');
const userModel = require('./models/user');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const cookieParser = require('cookie-parser');

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');

// Login Page
app.get('/', (req, res) => {
    res.render('login');
});

// Login User
app.post('/user/login', async (req, res) => {
    let user = await userModel.findOne({ email: req.body.email });
    if (!user) return res.send("Email or password is wrong");

    bcrypt.compare(req.body.password, user.password, (err, result) => {
        if (!result) return res.send("Email or password is wrong");
        let token = jwt.sign({ email: user.email, username: user.username, userid: user._id }, 'awxmiawsg');
        res.cookie("token", token);
        res.redirect(`/profile/${user._id}`);
    });
});
// Logout
app.get('/logout', (req, res) => {
    res.clearCookie("token");
    res.redirect('/');
});

// ======= Middleware to check login =======
function isLoggedIn(req, res, next) {
    if (!req.cookies.token) return res.redirect('/');
    try {
        let data = jwt.verify(req.cookies.token, 'awxmiawsg');
        req.user = data;
        next();
    } catch (err) {
        return res.redirect('/');
    }
}
// Signup Page
app.get('/signup', (req, res) => {
    res.render('signUp');
});

// Create User
app.post('/user/create', async (req, res) => {
    let { username, email, password, birthday, address } = req.body;

    let user = await userModel.findOne({ email });
    if (user) return res.send("This account is already created");

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    const createdUser = await userModel.create({
        username,
        email,
        password: hash,
        birthday,
        address,
    });

    let token = jwt.sign({ email, username, userid: createdUser._id }, 'awxmiawsg');
    res.cookie("token", token);
    res.redirect('/');
});

// Profile Page
app.get('/profile/:userid', isLoggedIn, async (req, res) => {
    if (req.user.userid !== req.params.userid) return res.send("Not authorized");
    let alltasks = await taskModel.find({ user: req.user.userid });
    res.render("profile", { user: req.user, alltasks, task: null });
});

// Create Task
app.post('/task/create', isLoggedIn, async (req, res) => {
    let { title, description, status } = req.body;

    await taskModel.create({
        user: req.user.userid,
        title,
        description,
        status
    });

    res.redirect(`/profile/${req.user.userid}`);
});

// Edit Task Page
app.get('/edit/:id', isLoggedIn, async (req, res) => {
    let task = await taskModel.findOne({ _id: req.params.id, user: req.user.userid });
    let alltasks = await taskModel.find({ user: req.user.userid });

    if (!task) return res.send("Task not found or you are not authorized");

    res.render("profile", { task, alltasks, user: req.user });
});

// Update Task
app.post('/update/:id', isLoggedIn, async (req, res) => {
    let {title, description, status}= req.body;
    await taskModel.findOneAndUpdate ({ _id: req.params.id, user: req.user.userid },{ title, description,status},{new: true});
    res.redirect(`/profile/${req.user.userid}`);
});

// Delete Task
app.get('/delete/:id', isLoggedIn, async (req, res) => {
    await taskModel.findOneAndDelete({ _id: req.params.id, user: req.user.userid });
    res.redirect(`/profile/${req.user.userid}`);
});

// To-Do tasks
app.get('/to-do', isLoggedIn, async (req, res, next) => {
    try {
        let tasks = await taskModel.find({ user: req.user.userid, status: "To Do" });
        res.render('ToDo', { tasks, status: "To Do", user: req.user });
    } catch (err) {
        next(err);
    }
});

// In Progress tasks
app.get('/inprogress', isLoggedIn, async (req, res, next) => {
    try {
        let tasks = await taskModel.find({ user: req.user.userid, status: "In Progress" });
        res.render('InProgress', { tasks, status: "In Progress", user: req.user });
    } catch (err) {
        next(err);
    }
});

// Completed tasks
app.get('/completed', isLoggedIn, async (req, res, next) => {
    try {
        let tasks = await taskModel.find({ user: req.user.userid, status: "Completed" });
        res.render('Completed', { tasks, status: "Completed", user: req.user });
    } catch (err) {
        next(err);
    }
});

// ======= Server =======
app.listen(3000, () => console.log('Server running on port 3000'));


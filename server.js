
// server.js - Express server with routes wired
const express = require('express');
const session = require('express-session');
const path = require('path');
const bodyParser = require('body-parser');
const flash = require('connect-flash');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(session({
  secret: 'replace_with_a_secure_secret',
  resave: false,
  saveUninitialized: false,
}));
app.use(flash());

// static files
app.use('/public', express.static(path.join(__dirname, 'public')));

// make session user available to templates (we use plain HTML, but handy)
app.use((req,res,next)=>{
  res.locals.currentUser = req.session.user || null;
  next();
});

// routes
const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const recordRoutes = require('./routes/records');
const apiRoutes = require('./routes/api');
const memberRoutes = require('./routes/member');

app.use('/', authRoutes);
app.use('/', profileRoutes);
app.use('/', recordRoutes);
app.use('/', apiRoutes);
app.use('/', memberRoutes);

app.listen(PORT, ()=> console.log('Server running on http://localhost:'+PORT));

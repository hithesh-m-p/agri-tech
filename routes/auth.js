
const express = require('express');
const router = express.Router();
const pool = require('../db');
const bcrypt = require('bcrypt');
const path = require('path');

// Serve HTML pages
router.get('/', (req,res)=> res.sendFile(path.join(__dirname,'../public/index.html')));
router.get('/signup_farmer', (req,res)=> res.sendFile(path.join(__dirname,'../public/signup_farmer.html')));
router.get('/signup_member', (req,res)=> res.sendFile(path.join(__dirname,'../public/signup_member.html')));
router.get('/login', (req,res)=> res.sendFile(path.join(__dirname,'../public/login.html')));

// register farmer
router.post('/register_farmer', async (req,res)=>{
  try{
    const { name, mobile, password, pin_code, village, taluk } = req.body;
    if(!name || !mobile || !password) return res.send('Missing');
    const [rows] = await pool.query('SELECT id FROM users WHERE mobile = ?', [mobile]);
    if(rows.length) return res.send('Mobile already registered. <a href="/login">Login</a>');
    const hash = await bcrypt.hash(password, 10);
    await pool.query('INSERT INTO users (role,name,mobile,password_hash,pin_code,village,taluk) VALUES (?,?,?,?,?,?,?)',
      ['farmer',name,mobile,hash,pin_code,village,taluk]);
    res.redirect('/login?registered=1');
  }catch(e){ console.error(e); res.status(500).send('Error'); }
});

// register member
router.post('/register_member', async (req,res)=>{
  try{
    const { name, email, mobile, password } = req.body;
    if(!name || !email || !mobile || !password) return res.send('Missing');
    const [rows] = await pool.query('SELECT id FROM users WHERE email = ? OR mobile = ?', [email,mobile]);
    if(rows.length) return res.send('Email or mobile already used.');
    const hash = await bcrypt.hash(password, 10);
    await pool.query('INSERT INTO users (role,name,email,mobile,password_hash) VALUES (?,?,?,?,?)',
      ['member',name,email,mobile,hash]);
    res.redirect('/login?registered=1');
  }catch(e){ console.error(e); res.status(500).send('Error'); }
});

// login
router.post('/login', async (req,res)=>{
  try{
    const { login, password } = req.body;
    if(!login || !password) return res.send('Missing');
    const [rows] = await pool.query('SELECT * FROM users WHERE mobile = ? OR email = ?', [login,login]);
    if(rows.length===0) return res.send('Invalid login');
    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if(!ok) return res.send('Invalid login');
    req.session.user = user;
    if(user.role === 'farmer') return res.redirect('/dashboard_farmer');
    else return res.redirect('/dashboard_member');
  }catch(e){ console.error(e); res.status(500).send('Error'); }
});

// logout
router.get('/logout', (req,res)=>{
  req.session.destroy(()=> res.redirect('/'));
});

module.exports = router;

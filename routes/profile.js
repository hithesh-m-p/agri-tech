
const express = require('express');
const router = express.Router();
const pool = require('../db');
const path = require('path');
const multer = require('multer');
const fs = require('fs');

// simple auth middleware
function requireLogin(req,res,next){
  if(!req.session.user) return res.redirect('/login');
  next();
}

const upload = multer({ dest: path.join(__dirname,'../public/uploads/') });

// serve profile page
router.get('/profile', requireLogin, (req,res)=>{
  res.sendFile(path.join(__dirname,'../public/profile.html'));
});

// handle profile update & photo upload (multipart)
router.post('/upload_profile', requireLogin, upload.single('photo'), async (req,res)=>{
  try{
    const user = req.session.user;
    const { name, dob, mobile, address } = req.body;
    let photo = user.photo;
    if(req.file){
      // rename file to safer name
      const ext = path.extname(req.file.originalname) || '.jpg';
      const newName = 'prof_' + Date.now() + ext;
      const newPath = path.join(__dirname,'../public/uploads/', newName);
      fs.renameSync(req.file.path, newPath);
      photo = newName;
    }
    await pool.query('UPDATE users SET name=?, dob=?, mobile=?, address=?, photo=? WHERE id=?',
      [name || user.name, dob || null, mobile || user.mobile, address || null, photo, user.id]);
    // refresh session user
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [user.id]);
    req.session.user = rows[0];
    res.redirect('/profile');
  }catch(e){ console.error(e); res.status(500).send('Error'); }
});

module.exports = router;


const express = require('express');
const router = express.Router();
const pool = require('../db');
const path = require('path');

function requireLogin(req,res,next){
  if(!req.session.user) return res.redirect('/login');
  next();
}

router.get('/dashboard_member', requireLogin, async (req,res)=>{
  if(req.session.user.role !== 'member') return res.send('Access denied');
  res.sendFile(path.join(__dirname,'../public/dashboard_member.html'));
});

router.post('/send_message', requireLogin, async (req,res)=>{
  try{
    const from = req.session.user.id;
    const to = parseInt(req.body.to_user);
    const message = req.body.message || '';
    const is_reply = req.body.is_reply ? 1 : 0;
    await pool.query('INSERT INTO messages (from_user,to_user,message,is_reply) VALUES (?,?,?,?)', [from,to,message,is_reply]);
    res.redirect(req.get('Referrer') || '/dashboard_member');
  }catch(e){ console.error(e); res.status(500).send('Error'); }
});

module.exports = router;


const express = require('express');
const router = express.Router();
const pool = require('../db');

function requireLogin(req,res,next){
  if(!req.session.user) return res.status(401).json({error:'unauth'});
  next();
}

router.get('/api/me', requireLogin, async (req,res)=>{
  const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [req.session.user.id]);
  res.json(rows[0] || null);
});

router.get('/api/all_records', requireLogin, async (req,res)=>{
  const [rows] = await pool.query('SELECT r.*, u.name as farmer_name, u.village, u.taluk, u.id as user_id FROM records r JOIN users u ON r.user_id = u.id ORDER BY r.created_at DESC');
  res.json(rows);
});

router.get('/api/my_messages', requireLogin, async (req,res)=>{
  const [rows] = await pool.query('SELECT m.*, u.name as from_name FROM messages m JOIN users u ON m.from_user = u.id WHERE m.to_user = ? ORDER BY m.created_at DESC', [req.session.user.id]);
  res.json(rows);
});

module.exports = router;


const express = require('express');
const router = express.Router();
const pool = require('../db');
const path = require('path');
const multer = require('multer');
const fs = require('fs');

function requireLogin(req,res,next){
  if(!req.session.user) return res.redirect('/login');
  next();
}

const upload = multer({ dest: path.join(__dirname,'../public/uploads/') });

// farmer dashboard
router.get('/dashboard_farmer', requireLogin, async (req,res)=>{
  if(req.session.user.role !== 'farmer') return res.send('Access denied');
  res.sendFile(path.join(__dirname,'../public/dashboard_farmer.html'));
});

// save record
router.post('/save_record', requireLogin, upload.single('image'), async (req,res)=>{
  try{
    if(req.session.user.role !== 'farmer') return res.send('Access denied');
    const { crop_name, days_completed, soil_type, temperature, moisture, npk, humidity } = req.body;
    let image = null;
    if(req.file){
      const ext = path.extname(req.file.originalname) || '.jpg';
      const newName = 'rec_' + Date.now() + ext;
      fs.renameSync(req.file.path, path.join(__dirname,'../public/uploads/', newName));
      image = newName;
    }
    await pool.query('INSERT INTO records (user_id,crop_name,days_completed,soil_type,temperature,moisture,npk,humidity,image) VALUES (?,?,?,?,?,?,?,?,?)',
      [req.session.user.id,crop_name || '',parseInt(days_completed)||0,soil_type||'',temperature||null,moisture||null,npk||'',humidity||null,image]);
    res.redirect('/dashboard_farmer');
  }catch(e){ console.error(e); res.status(500).send('Error'); }
});

// serve edit / update / delete via endpoints similar to PHP
router.get('/edit_record', requireLogin, async (req,res)=>{
  // serve page - frontend will fetch data via API
  res.sendFile(path.join(__dirname,'../public/edit_record.html'));
});

router.get('/api/my_records', requireLogin, async (req,res)=>{
  const [rows] = await pool.query('SELECT * FROM records WHERE user_id = ? ORDER BY created_at DESC', [req.session.user.id]);
  res.json(rows);
});

router.post('/update_record', requireLogin, upload.single('image'), async (req,res)=>{
  try{
    const id = parseInt(req.body.id);
    const [rows] = await pool.query('SELECT * FROM records WHERE id = ?', [id]);
    if(rows.length===0) return res.send('Not found');
    const rec = rows[0];
    if(rec.user_id !== req.session.user.id) return res.send('Not allowed');
    let image = rec.image;
    if(req.file){
      const ext = path.extname(req.file.originalname) || '.jpg';
      const newName = 'rec_' + Date.now() + ext;
      fs.renameSync(req.file.path, path.join(__dirname,'../public/uploads/', newName));
      image = newName;
    }
    await pool.query('UPDATE records SET crop_name=?,days_completed=?,soil_type=?,temperature=?,moisture=?,npk=?,humidity=?,image=? WHERE id=?',
      [req.body.crop_name, parseInt(req.body.days_completed)||0, req.body.soil_type, req.body.temperature||null, req.body.moisture||null, req.body.npk||'', req.body.humidity||null, image, id]);
    res.redirect('/dashboard_farmer');
  }catch(e){ console.error(e); res.status(500).send('Error'); }
});

router.get('/delete_record', requireLogin, async (req,res)=>{
  try{
    const id = parseInt(req.query.id);
    const [rows] = await pool.query('SELECT * FROM records WHERE id = ?', [id]);
    if(!rows.length) return res.send('Not found');
    if(rows[0].user_id !== req.session.user.id) return res.send('Not allowed');
    await pool.query('DELETE FROM records WHERE id = ?', [id]);
    res.redirect('/dashboard_farmer');
  }catch(e){ console.error(e); res.status(500).send('Error'); }
});

module.exports = router;

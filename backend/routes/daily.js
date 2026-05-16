const express = require('express');
const { db } = require('../data/db');

const router = express.Router();

router.get('/today', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const dailyTips = db.get('dailyTips').value();
    
    let tip = dailyTips.find(t => t.date === today);
    
    if (!tip && dailyTips.length > 0) {
      const randomIndex = Math.floor(Math.random() * dailyTips.length);
      tip = dailyTips[randomIndex];
    }
    
    res.json({ success: true, data: tip });
  } catch (error) {
    res.status(500).json({ error: '获取每日常识失败' });
  }
});

router.get('/carousel', async (req, res) => {
  try {
    const tips = db.get('dailyTips').take(5).value();
    res.json({ success: true, data: tips });
  } catch (error) {
    res.status(500).json({ error: '获取轮播内容失败' });
  }
});

module.exports = router;

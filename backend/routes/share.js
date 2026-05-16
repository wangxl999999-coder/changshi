const express = require('express');
const { db } = require('../data/db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { knowledgeId, platform } = req.body;
    
    const newShare = {
      id: Date.now(),
      userId: req.user.id,
      knowledgeId: parseInt(knowledgeId),
      platform: platform || 'other',
      createdAt: new Date().toISOString()
    };
    
    db.get('shares').push(newShare).write();
    
    res.json({ success: true, data: newShare });
  } catch (error) {
    res.status(500).json({ error: '分享记录失败' });
  }
});

router.get('/:knowledgeId', async (req, res) => {
  try {
    const { knowledgeId } = req.params;
    
    const shareCount = db.get('shares').filter({ knowledgeId: parseInt(knowledgeId) }).value().length;
    
    res.json({ success: true, data: { shareCount } });
  } catch (error) {
    res.status(500).json({ error: '获取分享数失败' });
  }
});

module.exports = router;

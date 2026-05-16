const express = require('express');
const { db } = require('../data/db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const favorites = db.get('favorites').filter({ userId: req.user.id }).value();
    const allKnowledge = db.get('knowledge').value();
    
    const favoriteWithKnowledge = favorites.map(fav => {
      const knowledge = allKnowledge.find(k => k.id === fav.knowledgeId);
      return { ...fav, knowledge };
    }).filter(f => f.knowledge);
    
    res.json({ success: true, data: favoriteWithKnowledge });
  } catch (error) {
    res.status(500).json({ error: '获取收藏失败' });
  }
});

router.post('/:knowledgeId', authMiddleware, async (req, res) => {
  try {
    const { knowledgeId } = req.params;
    
    const existing = db.get('favorites').find(
      f => f.userId === req.user.id && f.knowledgeId === parseInt(knowledgeId)
    ).value();
    
    if (existing) {
      return res.status(400).json({ error: '已经收藏过了' });
    }
    
    const newFavorite = {
      id: Date.now(),
      userId: req.user.id,
      knowledgeId: parseInt(knowledgeId),
      createdAt: new Date().toISOString()
    };
    
    db.get('favorites').push(newFavorite).write();
    
    res.json({ success: true, data: newFavorite });
  } catch (error) {
    res.status(500).json({ error: '收藏失败' });
  }
});

router.delete('/:knowledgeId', authMiddleware, async (req, res) => {
  try {
    const { knowledgeId } = req.params;
    
    db.get('favorites').remove(
      f => f.userId === req.user.id && f.knowledgeId === parseInt(knowledgeId)
    ).write();
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: '取消收藏失败' });
  }
});

module.exports = router;

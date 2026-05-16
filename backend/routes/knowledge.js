const express = require('express');
const { db } = require('../data/db');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/search', async (req, res) => {
  try {
    const { keyword } = req.query;
    
    if (!keyword) {
      return res.status(400).json({ error: '请输入搜索关键词' });
    }
    
    const allKnowledge = db.get('knowledge').value();
    const results = allKnowledge.filter(item => 
      item.title.includes(keyword) || 
      item.content.includes(keyword) ||
      (item.tags && item.tags.includes(keyword))
    );
    
    res.json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ error: '搜索失败' });
  }
});

router.get('/categories', async (req, res) => {
  try {
    const allKnowledge = db.get('knowledge').value();
    const categories = [...new Set(allKnowledge.map(item => item.category))];
    
    const categoryData = categories.map(category => ({
      name: category,
      subcategories: [...new Set(allKnowledge
        .filter(item => item.category === category)
        .map(item => item.subcategory))]
    }));
    
    res.json({ success: true, data: categoryData });
  } catch (error) {
    res.status(500).json({ error: '获取分类失败' });
  }
});

router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const { subcategory } = req.query;
    
    let results = db.get('knowledge').filter({ category }).value();
    
    if (subcategory) {
      results = results.filter(item => item.subcategory === subcategory);
    }
    
    res.json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ error: '获取内容失败' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const item = db.get('knowledge').find({ id: parseInt(id) }).value();
    
    if (!item) {
      return res.status(404).json({ error: '内容不存在' });
    }
    
    res.json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ error: '获取内容失败' });
  }
});

router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { category, subcategory, title, content, canEat, harm, correctMethod, tags } = req.body;
    
    const newItem = {
      id: Date.now(),
      category,
      subcategory,
      title,
      content,
      canEat: canEat !== undefined ? canEat : true,
      harm: harm || '',
      correctMethod: correctMethod || '',
      tags: tags || [],
      createdAt: new Date().toISOString()
    };
    
    db.get('knowledge').push(newItem).write();
    
    res.json({ success: true, data: newItem });
  } catch (error) {
    res.status(500).json({ error: '添加失败' });
  }
});

router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    
    const item = db.get('knowledge').find({ id: parseInt(id) }).value();
    
    if (!item) {
      return res.status(404).json({ error: '内容不存在' });
    }
    
    db.get('knowledge').find({ id: parseInt(id) }).assign(req.body).write();
    const updatedItem = db.get('knowledge').find({ id: parseInt(id) }).value();
    
    res.json({ success: true, data: updatedItem });
  } catch (error) {
    res.status(500).json({ error: '更新失败' });
  }
});

router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    
    db.get('knowledge').remove({ id: parseInt(id) }).write();
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: '删除失败' });
  }
});

module.exports = router;

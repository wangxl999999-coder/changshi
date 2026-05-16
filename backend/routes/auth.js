const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../data/db');
const { JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { username, password, email } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: '用户名和密码不能为空' });
    }
    
    if (db.get('users').find({ username }).value()) {
      return res.status(400).json({ error: '用户名已存在' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      id: Date.now(),
      username,
      password: hashedPassword,
      email: email || '',
      role: 'user',
      createdAt: new Date().toISOString()
    };
    
    db.get('users').push(newUser).write();
    
    res.json({ 
      success: true, 
      message: '注册成功',
      user: { id: newUser.id, username: newUser.username, role: newUser.role }
    });
  } catch (error) {
    res.status(500).json({ error: '注册失败' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const user = db.get('users').find({ username }).value();
    
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ error: '用户名或密码错误' });
    }
    
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({
      success: true,
      token,
      user: { id: user.id, username: user.username, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ error: '登录失败' });
  }
});

module.exports = router;

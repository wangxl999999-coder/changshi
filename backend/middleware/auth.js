const jwt = require('jsonwebtoken');
const { db } = require('../data/db');

const JWT_SECRET = process.env.JWT_SECRET || 'changshi-secret-key-2024';

async function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: '未登录，请先登录' });
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = db.get('users').find({ id: decoded.userId }).value();
    
    if (!user) {
      return res.status(401).json({ error: '用户不存在' });
    }
    
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: '登录已过期，请重新登录' });
  }
}

function adminMiddleware(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: '无权限访问' });
  }
  next();
}

module.exports = { authMiddleware, adminMiddleware, JWT_SECRET };

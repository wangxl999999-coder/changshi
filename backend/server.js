const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDB } = require('./data/db');

const authRoutes = require('./routes/auth');
const knowledgeRoutes = require('./routes/knowledge');
const favoriteRoutes = require('./routes/favorite');
const dailyRoutes = require('./routes/daily');
const quizRoutes = require('./routes/quiz');
const shareRoutes = require('./routes/share');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

app.use('/api/auth', authRoutes);
app.use('/api/knowledge', knowledgeRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/daily', dailyRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/share', shareRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '科普常识网站API运行正常' });
});

app.use((req, res, next) => {
  if (!req.path.startsWith('/api/')) {
    return res.sendFile(path.join(__dirname, '../public/index.html'));
  }
  next();
});

function startServer() {
  try {
    initDB();
    console.log('数据库初始化完成');
    
    app.listen(PORT, () => {
      console.log(`服务器运行在 http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('服务器启动失败:', error);
  }
}

startServer();

const express = require('express');
const { db } = require('../data/db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/questions', async (req, res) => {
  try {
    const { level, limit = 10 } = req.query;
    
    let questions = [...db.get('quizzes').value()];
    
    if (level) {
      questions = questions.filter(q => q.level === parseInt(level));
    }
    
    questions.sort(() => Math.random() - 0.5);
    questions = questions.slice(0, parseInt(limit));
    
    const questionsWithoutAnswer = questions.map(({ answer, explanation, ...q }) => q);
    
    res.json({ success: true, data: questionsWithoutAnswer });
  } catch (error) {
    res.status(500).json({ error: '获取题目失败' });
  }
});

router.post('/submit', authMiddleware, async (req, res) => {
  try {
    const { answers } = req.body;
    
    const quizzes = db.get('quizzes').value();
    let correctCount = 0;
    const results = answers.map(ans => {
      const question = quizzes.find(q => q.id === ans.questionId);
      const isCorrect = question && question.answer === ans.selected;
      if (isCorrect) correctCount++;
      return {
        questionId: ans.questionId,
        isCorrect,
        correctAnswer: question?.answer,
        explanation: question?.explanation
      };
    });
    
    const record = {
      id: Date.now(),
      userId: req.user.id,
      score: correctCount,
      total: answers.length,
      createdAt: new Date().toISOString()
    };
    
    db.get('quizRecords').push(record).write();
    
    res.json({ 
      success: true, 
      data: {
        score: correctCount,
        total: answers.length,
        results
      }
    });
  } catch (error) {
    res.status(500).json({ error: '提交答案失败' });
  }
});

router.get('/rank', async (req, res) => {
  try {
    const quizRecords = db.get('quizRecords').value();
    const users = db.get('users').value();
    
    const userScores = {};
    quizRecords.forEach(record => {
      if (!userScores[record.userId]) {
        userScores[record.userId] = { userId: record.userId, totalScore: 0, count: 0 };
      }
      userScores[record.userId].totalScore += record.score;
      userScores[record.userId].count++;
    });
    
    const rankList = Object.values(userScores)
      .map(item => {
        const user = users.find(u => u.id === item.userId);
        return {
          username: user?.username || '未知用户',
          totalScore: item.totalScore,
          avgScore: (item.totalScore / item.count).toFixed(1)
        };
      })
      .sort((a, b) => b.totalScore - a.totalScore)
      .slice(0, 10);
    
    res.json({ success: true, data: rankList });
  } catch (error) {
    res.status(500).json({ error: '获取排行榜失败' });
  }
});

module.exports = router;

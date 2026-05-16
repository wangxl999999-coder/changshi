const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');

const file = path.join(__dirname, 'db.json');
const adapter = new FileSync(file);
const db = low(adapter);

function initDB() {
  db.defaults({
    users: [],
    knowledge: [],
    favorites: [],
    quizzes: [],
    quizRecords: [],
    dailyTips: [],
    shares: []
  }).write();
  
  if (!db.get('knowledge').value() || db.get('knowledge').value().length === 0) {
    initSampleData();
  }
}

function initSampleData() {
  const knowledgeData = [
    {
      id: 1,
      category: '食材安全',
      subcategory: '变质食物避雷',
      title: '发芽的土豆能吃吗',
      content: '发芽的土豆含有龙葵素，食用后可能引起中毒，出现恶心、呕吐、腹痛等症状。',
      canEat: false,
      harm: '龙葵素中毒，严重时可能危及生命',
      correctMethod: '发芽严重的土豆应丢弃；轻微发芽的可深挖芽眼及周围皮层后食用',
      tags: ['土豆', '发芽', '中毒'],
      createdAt: new Date().toISOString()
    },
    {
      id: 2,
      category: '食材安全',
      subcategory: '食材保鲜',
      title: '香蕉的正确保存方法',
      content: '香蕉不宜放入冰箱保存，低温会导致香蕉表皮变黑。',
      canEat: true,
      harm: '无',
      correctMethod: '悬挂保存，避免挤压；用保鲜膜包裹香蕉柄部可延长保存时间',
      tags: ['香蕉', '保鲜', '水果'],
      createdAt: new Date().toISOString()
    },
    {
      id: 3,
      category: '食材安全',
      subcategory: '相克误区',
      title: '虾和维生素C能一起吃吗',
      content: '网传虾与维生素C同食会产生砒霜中毒，实际上日常食物中的量远达不到中毒剂量。',
      canEat: true,
      harm: '正常食用无危害',
      correctMethod: '可以正常搭配食用，不必担心',
      tags: ['虾', '维生素C', '相克'],
      createdAt: new Date().toISOString()
    },
    {
      id: 4,
      category: '家居生活',
      subcategory: '家电安全',
      title: '微波炉能加热鸡蛋吗',
      content: '微波炉加热整颗鸡蛋会因内部压力过大而爆炸。',
      canEat: false,
      harm: '可能引起爆炸，造成人身伤害',
      correctMethod: '打散后加热，或在蛋壳上扎孔后低火加热',
      tags: ['微波炉', '鸡蛋', '安全'],
      createdAt: new Date().toISOString()
    },
    {
      id: 5,
      category: '健康养生',
      subcategory: '吃药禁忌',
      title: '感冒药能混着吃吗',
      content: '多种感冒药同时服用可能导致某些成分过量，造成肝肾损伤。',
      canEat: false,
      harm: '成分过量导致肝肾损伤',
      correctMethod: '遵医嘱服用，避免重复用药',
      tags: ['感冒药', '用药', '禁忌'],
      createdAt: new Date().toISOString()
    },
    {
      id: 6,
      category: '育儿常识',
      subcategory: '儿童饮食禁忌',
      title: '婴儿能吃蜂蜜吗',
      content: '1岁以下婴儿不能食用蜂蜜，可能感染肉毒杆菌。',
      canEat: false,
      harm: '肉毒杆菌感染风险',
      correctMethod: '1岁以下禁止食用，1岁以上可适量食用',
      tags: ['蜂蜜', '婴儿', '安全'],
      createdAt: new Date().toISOString()
    },
    {
      id: 7,
      category: '节气时令',
      subcategory: '时令禁忌',
      title: '惊蛰节气养生要点',
      content: '惊蛰时节天气转暖，应注意预防感冒，饮食宜清淡。',
      canEat: true,
      harm: '无',
      correctMethod: '多吃新鲜蔬菜，适当运动增强免疫力',
      tags: ['惊蛰', '节气', '养生'],
      createdAt: new Date().toISOString()
    },
    {
      id: 8,
      category: '食材安全',
      subcategory: '相克误区',
      title: '牛奶和橘子能一起吃吗',
      content: '牛奶中的蛋白质遇到橘子中的果酸会凝固，影响消化吸收。',
      canEat: true,
      harm: '可能引起消化不良',
      correctMethod: '间隔1小时以上食用更佳',
      tags: ['牛奶', '橘子', '相克'],
      createdAt: new Date().toISOString()
    },
    {
      id: 9,
      category: '家居生活',
      subcategory: '清洁妙招',
      title: '如何去除水壶水垢',
      content: '水壶使用时间长了会产生水垢，影响水质和加热效率。',
      canEat: true,
      harm: '无',
      correctMethod: '用白醋或小苏打加水煮沸后静置，水垢可轻松去除',
      tags: ['水壶', '水垢', '清洁'],
      createdAt: new Date().toISOString()
    },
    {
      id: 10,
      category: '健康养生',
      subcategory: '运动误区',
      title: '饭后立即运动好吗',
      content: '饭后立即运动会影响消化功能，长期可能引起肠胃疾病。',
      canEat: true,
      harm: '影响消化，可能导致肠胃不适',
      correctMethod: '饭后1-2小时再进行运动',
      tags: ['饭后', '运动', '误区'],
      createdAt: new Date().toISOString()
    }
  ];

  knowledgeData.forEach(item => {
    db.get('knowledge').push(item).write();
  });

  const dailyTipsData = [
    {
      id: 1,
      date: '2026-05-16',
      content: '冷水洗脸美容保健，可改善面部血液循环，增强皮肤弹性。',
      source: '生活百科'
    },
    {
      id: 2,
      date: '2026-05-17',
      content: '饭后吃水果是错误的观念，应在饭前1小时吃水果。',
      source: '健康时报'
    },
    {
      id: 3,
      date: '2026-05-18',
      content: '喝酸奶能解酒后烦躁，酸奶能保护胃黏膜、延缓酒精吸收。',
      source: '养生堂'
    },
    {
      id: 4,
      date: '2026-05-19',
      content: '每天喝8杯水有助于新陈代谢，保持身体健康。',
      source: '健康指南'
    },
    {
      id: 5,
      date: '2026-05-20',
      content: '午睡时间不宜过长，20-30分钟最佳，可有效恢复精力。',
      source: '生活小百科'
    }
  ];

  dailyTipsData.forEach(item => {
    db.get('dailyTips').push(item).write();
  });

  const quizzesData = [
    {
      id: 1,
      level: 1,
      question: '发芽的土豆能吃吗？',
      options: ['能吃', '不能吃', '去掉芽就能吃', '不知道'],
      answer: 2,
      explanation: '发芽的土豆含有龙葵素，即使去掉芽也不安全，应丢弃。'
    },
    {
      id: 2,
      level: 1,
      question: '香蕉应该怎么保存？',
      options: ['放冰箱', '常温悬挂', '放塑料袋密封', '阳光下晒'],
      answer: 1,
      explanation: '香蕉悬挂保存可避免挤压，延长保鲜时间。'
    },
    {
      id: 3,
      level: 2,
      question: '1岁以下婴儿能吃蜂蜜吗？',
      options: ['可以', '不可以', '少量可以', '稀释后可以'],
      answer: 1,
      explanation: '1岁以下婴儿肠道菌群尚未健全，食用蜂蜜可能感染肉毒杆菌。'
    },
    {
      id: 4,
      level: 1,
      question: '微波炉可以加热整颗带壳鸡蛋吗？',
      options: ['可以', '不可以', '只有大火可以', '只有小火可以'],
      answer: 1,
      explanation: '微波炉加热整颗鸡蛋会因内部压力过大而爆炸。'
    },
    {
      id: 5,
      level: 2,
      question: '去除水壶水垢的有效方法是？',
      options: ['用刀刮', '用白醋煮沸', '用洗洁精洗', '用水冲'],
      answer: 1,
      explanation: '用白醋或小苏打加水煮沸后静置，水垢可轻松去除。'
    }
  ];

  quizzesData.forEach(item => {
    db.get('quizzes').push(item).write();
  });

  db.get('users').push({
    id: 999,
    username: 'admin',
    password: '$2a$10$9zPvDkC8g8h7j6k5m4n3b2v1x0z9y8w7v6u5t4s3r2q1p0o9n8m7l6',
    email: 'admin@example.com',
    role: 'admin',
    createdAt: new Date().toISOString()
  }).write();
}

module.exports = { db, initDB };

const bcrypt = require('bcryptjs');
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');

const file = path.join(__dirname, 'backend/data/db.json');
const adapter = new FileSync(file);
const db = low(adapter);

async function createAdmin() {
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  const existingUser = db.get('users').find({ username: 'admin' }).value();
  if (existingUser) {
    db.get('users').remove({ username: 'admin' }).write();
  }
  
  db.get('users').push({
    id: 999,
    username: 'admin',
    password: hashedPassword,
    email: 'admin@example.com',
    role: 'admin',
    createdAt: new Date().toISOString()
  }).write();
  
  console.log('管理员账号创建成功！');
  console.log('用户名: admin');
  console.log('密码: admin123');
}

createAdmin();

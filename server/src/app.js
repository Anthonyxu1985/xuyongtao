const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const config = require('./config');
const { sequelize, testConnection } = require('./config/database');
const db = require('./models');

// 创建 Express 应用
const app = express();

// ============ 中间件配置 ============

app.use(helmet());

app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', 'https://your-domain.com'],
  credentials: true
}));

app.use(morgan('dev'));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { code: 429, message: '请求过于频繁，请稍后再试' }
});
app.use('/api/', limiter);

// ============ 路由配置 ============

app.get('/health', (req, res) => {
  res.json({
    code: 0,
    message: 'OK',
    timestamp: Date.now()
  });
});

app.use('/api/user', require('./routes/user.routes'));
app.use('/api/courses', require('./routes/course.routes'));
app.use('/api/bookings', require('./routes/booking.routes'));
app.use('/api/admin', require('./routes/admin.routes'));

// ============ 错误处理 ============

app.use((req, res) => {
  res.status(404).json({ code: 404, message: '接口不存在' });
});

app.use((err, req, res, next) => {
  console.error('❌ 服务器错误:', err.message);
  res.status(err.status || 500).json({
    code: err.status || 500,
    message: err.message || '服务器内部错误',
    ...(config.nodeEnv === 'development' && { stack: err.stack })
  });
});

// ============ 启动服务器 ============

const PORT = config.port || 3000;

const startServer = async () => {
  try {
    // 测试数据库连接
    await testConnection();

    // 开发环境：自动同步表结构（SQLite 模式下必须）
    if (config.nodeEnv === 'development') {
      await sequelize.sync({ alter: true });
      console.log('✅ 数据库表结构已同步');

      // 创建种子数据（如果表为空）
      const courseCount = await db.Course.count();
      if (courseCount === 0) {
        console.log('🌱 正在创建种子数据...');

        // 创建分类
        const categories = await db.Category.bulkCreate([
          { name: '健身', sort_order: 100, status: 1 },
          { name: '瑜伽', sort_order: 90, status: 1 },
          { name: '亲子', sort_order: 80, status: 1 },
          { name: '艺术', sort_order: 70, status: 1 },
          { name: '养生', sort_order: 60, status: 1 }
        ]);

        // 创建教练
        const coaches = await db.Coach.bulkCreate([
          { name: '李教练', bio: '10年瑜伽教学经验', specialties: '瑜伽,哈他', rating: 4.8, status: 1 },
          { name: '王教练', bio: '前国家游泳队队员', specialties: '游泳,自由泳', rating: 4.9, status: 1 },
          { name: '张老师', bio: '儿童绘画教育专家', specialties: '绘画,创意美术', rating: 4.7, status: 1 }
        ]);

        // 创建课程
        const now = new Date();
        await db.Course.bulkCreate([
          {
            name: '瑜伽基础课', category_id: categories[1].id, coach_id: coaches[0].id,
            price: 99.00, total_slots: 12, available_slots: 8,
            start_time: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
            end_time: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
            location: '朝阳区XX瑜伽馆', address: '北京市朝阳区XX路XX号3楼',
            description: '适合零基础学员，由资深瑜伽教练授课。课程内容涵盖基础体式、呼吸法和冥想入门。',
            cancel_deadline_hours: 2, status: 1, sort_order: 100
          },
          {
            name: '亲子绘画体验', category_id: categories[2].id, coach_id: coaches[2].id,
            price: 59.00, total_slots: 10, available_slots: 5,
            start_time: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
            end_time: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000 + 90 * 60 * 1000),
            location: '海淀区XX艺术中心', address: '北京市海淀区XX路XX号2楼',
            description: '专为3-6岁亲子设计的绘画课程，启发孩子的想象力和创造力。',
            cancel_deadline_hours: 4, status: 1, sort_order: 90
          },
          {
            name: '游泳私教课', category_id: categories[0].id, coach_id: coaches[1].id,
            price: 199.00, total_slots: 6, available_slots: 3,
            start_time: new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000),
            end_time: new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
            location: '西城区XX游泳馆', address: '北京市西城区XX路XX号B1',
            description: '一对一私教课程，从零学会自由泳。适合成人和青少年。',
            cancel_deadline_hours: 6, status: 1, sort_order: 80
          },
          {
            name: '太极拳养生班', category_id: categories[4].id, coach_id: null,
            price: 49.00, total_slots: 20, available_slots: 15,
            start_time: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
            end_time: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000 + 90 * 60 * 1000),
            location: '东城区XX公园', address: '北京市东城区XX公园东门',
            description: '传统杨氏太极拳24式，适合中老年人养生锻炼。',
            cancel_deadline_hours: 3, status: 1, sort_order: 70
          }
        ]);

        // 创建默认管理员
        const passwordHash = await bcrypt.hash('admin123', 10);
        await db.Admin.create({
          username: 'admin',
          password_hash: passwordHash,
          name: '超级管理员',
          role: 1,
          status: 1
        });

        console.log('✅ 种子数据创建完成');
      }
    }

    // 启动服务器
    app.listen(PORT, () => {
      console.log(`
╔═══════════════════════════════════════════╗
║  🎯 活动课程预约小程序 - 后端服务          ║
╠═══════════════════════════════════════════╣
║  环境：${config.nodeEnv.padEnd(33)}║
║  端口：${String(PORT).padEnd(33)}║
║  健康检查：http://localhost:${PORT}/health${' '.repeat(23 - String(PORT).length)}║
║  管理员：admin / admin123${' '.repeat(17)}║
╚═══════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('❌ 启动失败:', error.message);
    process.exit(1);
  }
};

// 优雅退出
process.on('SIGTERM', async () => {
  await sequelize.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  await sequelize.close();
  process.exit(0);
});

startServer();

module.exports = app;

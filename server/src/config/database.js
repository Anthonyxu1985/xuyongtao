const { Sequelize } = require('sequelize');
const config = require('./index');

// 判断是否使用 SQLite（本地开发且无 MySQL 时自动降级）
const useSQLite = process.env.USE_SQLITE === 'true' || config.nodeEnv === 'development';

let sequelize;

if (useSQLite) {
  // SQLite 模式（本地开发用，零配置）
  console.log('📦 使用 SQLite 数据库（本地开发模式）');
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: './database.sqlite',
    logging: false,
    define: {
      timestamps: true,
      underscored: true,
      paranoid: false
    }
  });
} else {
  // MySQL 模式（生产环境）
  sequelize = new Sequelize(
    config.database.name,
    config.database.user,
    config.database.password,
    {
      host: config.database.host,
      port: config.database.port,
      dialect: config.database.dialect,
      logging: config.database.logging,
      pool: config.database.pool,
      define: {
        timestamps: true,
        underscored: true,
        paranoid: false
      },
      dialectOptions: {
        charset: 'utf8mb4'
      }
    }
  );
}

// 测试数据库连接
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ 数据库连接成功');
  } catch (error) {
    console.error('❌ 数据库连接失败:', error.message);
    process.exit(1);
  }
};

module.exports = {
  sequelize,
  testConnection
};

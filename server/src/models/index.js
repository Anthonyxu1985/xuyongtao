const fs = require('fs');
const path = require('path');
const { sequelize } = require('../config/database');
const basename = path.basename(__filename);

// 存储所有模型的对象
const db = {};

// 读取当前目录下所有模型文件（排除 index.js）
fs.readdirSync(__dirname)
  .filter(file => {
    return (file.indexOf('.') !== 0) && (file !== basename) && (file.slice(-3) === '.js') && (file.indexOf('.model.js') !== -1);
  })
  .forEach(file => {
    const modelFactory = require(path.join(__dirname, file));
    const model = modelFactory(sequelize);
    db[model.name] = model;
  });

// 建立模型间的关联关系
Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

// 导出 sequelize 实例和所有模型
db.sequelize = sequelize;

module.exports = db;

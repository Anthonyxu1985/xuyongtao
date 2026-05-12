const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Category = sequelize.define('Category', {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: '主键ID'
    },
    name: {
      type: DataTypes.STRING(64),
      allowNull: false,
      comment: '分类名称'
    },
    icon: {
      type: DataTypes.STRING(256),
      allowNull: true,
      comment: '分类图标URL'
    },
    sort_order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: '排序权重'
    },
    status: {
      type: DataTypes.TINYINT,
      defaultValue: 1,
      comment: '状态：1启用 0禁用'
    }
  }, {
    tableName: 'categories',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['status', 'sort_order'] }
    ]
  });

  // 关联关系
  Category.associate = (models) => {
    Category.hasMany(models.Course, { foreignKey: 'category_id', as: 'courses' });
  };

  return Category;
};

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Coach = sequelize.define('Coach', {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: '主键ID'
    },
    name: {
      type: DataTypes.STRING(64),
      allowNull: false,
      comment: '教练姓名'
    },
    avatar: {
      type: DataTypes.STRING(512),
      allowNull: true,
      comment: '头像URL'
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '个人简介'
    },
    specialties: {
      type: DataTypes.STRING(256),
      allowNull: true,
      comment: '擅长领域（逗号分隔）'
    },
    rating: {
      type: DataTypes.DECIMAL(2, 1),
      defaultValue: 0.0,
      comment: '评分（1-5）'
    },
    status: {
      type: DataTypes.TINYINT,
      defaultValue: 1,
      comment: '状态：1启用 0禁用'
    }
  }, {
    tableName: 'coaches',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['status', 'rating'] }
    ]
  });

  // 关联关系
  Coach.associate = (models) => {
    Coach.hasMany(models.Course, { foreignKey: 'coach_id', as: 'courses' });
  };

  return Coach;
};

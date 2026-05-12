const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Course = sequelize.define('Course', {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: '主键ID'
    },
    name: {
      type: DataTypes.STRING(128),
      allowNull: false,
      comment: '课程名称'
    },
    category_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      comment: '分类ID'
    },
    coach_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: true,
      comment: '教练ID'
    },
    cover_images: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: '封面图URL数组'
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '课程描述'
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      comment: '课程价格'
    },
    total_slots: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '总名额'
    },
    available_slots: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '剩余名额'
    },
    start_time: {
      type: DataTypes.DATE,
      allowNull: false,
      comment: '上课开始时间'
    },
    end_time: {
      type: DataTypes.DATE,
      allowNull: false,
      comment: '上课结束时间'
    },
    location: {
      type: DataTypes.STRING(256),
      allowNull: true,
      comment: '上课地点名称'
    },
    address: {
      type: DataTypes.STRING(256),
      allowNull: true,
      comment: '详细地址'
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 7),
      allowNull: true,
      comment: '纬度'
    },
    longitude: {
      type: DataTypes.DECIMAL(10, 7),
      allowNull: true,
      comment: '经度'
    },
    cancel_deadline_hours: {
      type: DataTypes.INTEGER,
      defaultValue: 2,
      comment: '免费取消截止时间（课程开始前N小时）'
    },
    status: {
      type: DataTypes.TINYINT,
      defaultValue: 1,
      comment: '状态：1上架 0下架'
    },
    sort_order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: '排序权重'
    }
  }, {
    tableName: 'courses',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['category_id', 'status'] },
      { fields: ['coach_id'] },
      { fields: ['start_time'] },
      { fields: ['status', 'sort_order'] },
      { fields: ['available_slots'] }
    ]
  });

  // 关联关系
  Course.associate = (models) => {
    Course.belongsTo(models.Category, { foreignKey: 'category_id', as: 'category' });
    Course.belongsTo(models.Coach, { foreignKey: 'coach_id', as: 'coach' });
    Course.hasMany(models.Booking, { foreignKey: 'course_id', as: 'bookings' });
  };

  return Course;
};

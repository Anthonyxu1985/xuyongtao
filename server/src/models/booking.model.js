const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Booking = sequelize.define('Booking', {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: '主键ID'
    },
    booking_no: {
      type: DataTypes.STRING(32),
      allowNull: false,
      unique: true,
      comment: '预约单号（如：BK2025070100001）'
    },
    user_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      comment: '用户ID'
    },
    course_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      comment: '课程ID'
    },
    contact_name: {
      type: DataTypes.STRING(64),
      allowNull: false,
      comment: '联系人姓名'
    },
    contact_phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
      comment: '联系人电话'
    },
    original_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      comment: '原价'
    },
    pay_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      comment: '实付金额'
    },
    status: {
      type: DataTypes.TINYINT,
      defaultValue: 1,
      comment: '状态：1待支付 2待上课 3已完成 4已取消 5已过期'
    },
    pay_time: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '支付时间'
    },
    pay_transaction_id: {
      type: DataTypes.STRING(64),
      allowNull: true,
      comment: '微信支付交易号'
    },
    cancel_time: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '取消时间'
    },
    cancel_reason: {
      type: DataTypes.STRING(256),
      allowNull: true,
      comment: '取消原因'
    },
    refund_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      comment: '退款金额'
    },
    refund_status: {
      type: DataTypes.TINYINT,
      defaultValue: 0,
      comment: '退款状态：0未退款 1退款中 2已退款 3退款失败'
    },
    refund_transaction_id: {
      type: DataTypes.STRING(64),
      allowNull: true,
      comment: '退款交易号'
    },
    checkin_time: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '签到时间'
    }
  }, {
    tableName: 'bookings',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['user_id', 'status'] },
      { fields: ['course_id'] },
      { fields: ['status'] },
      { fields: ['created_at'] },
      { fields: ['pay_transaction_id'] }
    ]
  });

  // 关联关系
  Booking.associate = (models) => {
    Booking.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    Booking.belongsTo(models.Course, { foreignKey: 'course_id', as: 'course' });
  };

  return Booking;
};

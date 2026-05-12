const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Message = sequelize.define('Message', {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: '主键ID'
    },
    user_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      comment: '用户ID'
    },
    type: {
      type: DataTypes.TINYINT,
      allowNull: false,
      comment: '类型：1预约成功 2课程提醒 3取消通知'
    },
    title: {
      type: DataTypes.STRING(128),
      allowNull: false,
      comment: '消息标题'
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: '消息内容'
    },
    is_read: {
      type: DataTypes.TINYINT,
      defaultValue: 0,
      comment: '是否已读：0未读 1已读'
    },
    related_id: {
      type: DataTypes.BIGINT,
      allowNull: true,
      comment: '关联业务ID（如booking_id）'
    }
  }, {
    tableName: 'messages',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['user_id', 'is_read'] },
      { fields: ['created_at'] }
    ]
  });

  // 关联关系
  Message.associate = (models) => {
    Message.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  };

  return Message;
};

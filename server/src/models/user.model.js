const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: '主键ID'
    },
    openid: {
      type: DataTypes.STRING(64),
      allowNull: false,
      unique: true,
      comment: '微信openid'
    },
    unionid: {
      type: DataTypes.STRING(64),
      allowNull: true,
      comment: '微信unionid'
    },
    nickname: {
      type: DataTypes.STRING(64),
      allowNull: true,
      comment: '用户昵称'
    },
    avatar_url: {
      type: DataTypes.STRING(512),
      allowNull: true,
      comment: '头像URL'
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
      comment: '手机号'
    },
    gender: {
      type: DataTypes.TINYINT,
      defaultValue: 0,
      comment: '性别：0未知 1男 2女'
    },
    status: {
      type: DataTypes.TINYINT,
      defaultValue: 1,
      comment: '状态：1正常 0禁用'
    }
  }, {
    tableName: 'users',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['phone'] },
      { fields: ['created_at'] }
    ]
  });

  // 关联关系
  User.associate = (models) => {
    User.hasMany(models.Booking, { foreignKey: 'user_id', as: 'bookings' });
    User.hasMany(models.Message, { foreignKey: 'user_id', as: 'messages' });
  };

  return User;
};

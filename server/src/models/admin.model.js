const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Admin = sequelize.define('Admin', {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: '主键ID'
    },
    username: {
      type: DataTypes.STRING(64),
      allowNull: false,
      unique: true,
      comment: '用户名'
    },
    password_hash: {
      type: DataTypes.STRING(256),
      allowNull: false,
      comment: '密码哈希'
    },
    name: {
      type: DataTypes.STRING(64),
      allowNull: true,
      comment: '姓名'
    },
    role: {
      type: DataTypes.TINYINT,
      defaultValue: 2,
      comment: '角色：1超级管理员 2运营 3只读'
    },
    status: {
      type: DataTypes.TINYINT,
      defaultValue: 1,
      comment: '状态：1正常 0禁用'
    },
    last_login_at: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '最后登录时间'
    }
  }, {
    tableName: 'admins',
    timestamps: true,
    underscored: true
  });

  return Admin;
};

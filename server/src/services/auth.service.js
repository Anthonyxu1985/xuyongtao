const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const config = require('../config');
const { User, Admin } = require('../models');

/**
 * 微信小程序登录
 * 1. 接收微信 code
 * 2. 调用微信接口获取 openid
 * 3. 查找或创建用户
 * 4. 返回 JWT Token
 */
const wechatLogin = async (code) => {
  try {
    if (!code) {
      throw new Error('code 不能为空');
    }
    
    // TODO: 调用微信接口获取 openid
    // const { data } = await axios.get('https://api.weixin.qq.com/sns/jscode2session', {
    //   params: {
    //     appid: config.wechat.appid,
    //     secret: config.wechat.secret,
    //     js_code: code,
    //     grant_type: 'authorization_code'
    //   }
    // });
    // const { openid, unionid } = data;
    
    // MVP 阶段：模拟 openid（实际部署时需要调用微信接口）
    const openid = `mock_openid_${Date.now()}`;
    const unionid = null;
    
    // 查找或创建用户
    let user = await User.findOne({ where: { openid } });
    
    if (!user) {
      user = await User.create({
        openid,
        unionid,
        nickname: '新用户',
        avatar_url: null,
        phone: null,
        gender: 0,
        status: 1
      });
    }
    
    // 生成 JWT Token
    const token = jwt.sign(
      { id: user.id, openid: user.openid },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );
    
    return {
      token,
      user: {
        id: user.id,
        nickname: user.nickname,
        avatar_url: user.avatar_url,
        phone: user.phone
      }
    };
  } catch (error) {
    throw new Error(`微信登录失败：${error.message}`);
  }
};

/**
 * 管理员登录
 */
const adminLogin = async (username, password) => {
  try {
    const admin = await Admin.findOne({ where: { username } });
    
    if (!admin || admin.status !== 1) {
      throw new Error('用户名或密码错误');
    }
    
    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, admin.password_hash);
    
    if (!isPasswordValid) {
      throw new Error('用户名或密码错误');
    }
    
    // 更新最后登录时间
    await admin.update({ last_login_at: new Date() });
    
    // 生成 JWT Token
    const token = jwt.sign(
      { id: admin.id, username: admin.username, role: admin.role },
      config.adminJwt.secret,
      { expiresIn: config.adminJwt.expiresIn }
    );
    
    return {
      token,
      admin: {
        id: admin.id,
        username: admin.username,
        name: admin.name,
        role: admin.role
      }
    };
  } catch (error) {
    throw new Error(`登录失败：${error.message}`);
  }
};

module.exports = {
  wechatLogin,
  adminLogin
};

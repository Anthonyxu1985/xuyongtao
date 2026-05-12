const jwt = require('jsonwebtoken');
const config = require('../config');

/**
 * 用户端认证中间件（微信小程序）
 * 验证请求头中的 JWT Token
 */
const authMiddleware = async (req, res, next) => {
  try {
    // 从请求头获取 Token
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];  // "Bearer <token>"
    
    if (!token) {
      return res.status(401).json({
        code: 401,
        message: '未授权，请先登录'
      });
    }
    
    // 验证 Token
    const decoded = jwt.verify(token, config.jwt.secret);
    
    // 将用户信息挂载到 req 对象
    req.user = {
      id: decoded.id,
      openid: decoded.openid
    };
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        code: 401,
        message: 'Token 已过期，请重新登录'
      });
    }
    
    return res.status(403).json({
      code: 403,
      message: 'Token 无效'
    });
  }
};

/**
 * 管理端认证中间件
 */
const adminAuthMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        code: 401,
        message: '未授权，请先登录'
      });
    }
    
    const decoded = jwt.verify(token, config.adminJwt.secret);
    
    req.admin = {
      id: decoded.id,
      username: decoded.username,
      role: decoded.role
    };
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        code: 401,
        message: 'Token 已过期，请重新登录'
      });
    }
    
    return res.status(403).json({
      code: 403,
      message: 'Token 无效'
    });
  }
};

module.exports = {
  authMiddleware,
  adminAuthMiddleware
};

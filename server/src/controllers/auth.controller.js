const authService = require('../services/auth.service');

/**
 * 微信小程序登录
 * POST /api/user/login
 */
const wechatLogin = async (req, res, next) => {
  try {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({
        code: 400,
        message: 'code 不能为空'
      });
    }
    
    const result = await authService.wechatLogin(code);
    
    res.json({
      code: 0,
      message: '登录成功',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 管理员登录
 * POST /api/admin/login
 */
const adminLogin = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({
        code: 400,
        message: '用户名和密码不能为空'
      });
    }
    
    const result = await authService.adminLogin(username, password);
    
    res.json({
      code: 0,
      message: '登录成功',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  wechatLogin,
  adminLogin
};

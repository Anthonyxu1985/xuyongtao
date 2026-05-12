const express = require('express');
const authController = require('../controllers/auth.controller');
const { adminAuthMiddleware } = require('../middlewares/auth.middleware');

const router = express.Router();

/**
 * 管理员登录
 * POST /api/admin/login
 * Body: { username: 'xxx', password: 'xxx' }
 */
router.post('/login', authController.adminLogin);

/**
 * 获取管理员信息（需要认证）
 * GET /api/admin/info
 */
router.get('/info', adminAuthMiddleware, (req, res) => {
  res.json({
    code: 0,
    message: 'success',
    data: {
      id: req.admin.id,
      username: req.admin.username,
      role: req.admin.role
    }
  });
});

module.exports = router;

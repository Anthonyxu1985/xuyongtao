const express = require('express');
const authController = require('../controllers/auth.controller');

const router = express.Router();

/**
 * 微信小程序登录
 * POST /api/user/login
 * Body: { code: 'xxx' }
 */
router.post('/login', authController.wechatLogin);

module.exports = router;

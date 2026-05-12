// pages/mine/mine.js - 个人中心
const app = getApp();

Page({
  data: {
    userInfo: null,
    isLogin: false
  },

  onShow() {
    this.checkLoginStatus();
  },

  // 检查登录状态
  checkLoginStatus() {
    const token = app.globalData.token || wx.getStorageSync('token');
    const userInfo = app.globalData.userInfo || wx.getStorageSync('userInfo');

    this.setData({
      isLogin: !!token,
      userInfo: userInfo || { nickname: '未登录', avatar_url: '' }
    });
  },

  // 微信登录
  async onLoginTap() {
    try {
      const loginRes = await wx.login();
      if (loginRes.code) {
        const api = require('../../services/api');
        const result = await api.wechatLogin(loginRes.code);
        app.setLoginInfo(result.token, result.user);
        this.setData({
          isLogin: true,
          userInfo: result.user
        });
        wx.showToast({ title: '登录成功', icon: 'success' });
      }
    } catch (err) {
      wx.showToast({ title: '登录失败', icon: 'none' });
    }
  },

  // 获取手机号
  async onGetPhone(e) {
    if (e.detail.errMsg !== 'getPhoneNumber:ok') return;

    // TODO: 将加密数据发送到后端解密
    wx.showToast({ title: '手机号绑定功能开发中', icon: 'none' });
  },

  // 跳转我的预约
  onMyBookingsTap() {
    wx.switchTab({ url: '/pages/booking/my/my' });
  },

  // 退出登录
  async onLogoutTap() {
    const confirm = await wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？'
    });

    if (confirm) {
      app.clearLoginInfo();
      this.setData({ isLogin: false, userInfo: { nickname: '未登录' } });
      wx.showToast({ title: '已退出', icon: 'success' });
    }
  }
});

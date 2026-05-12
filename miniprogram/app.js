// app.js - 小程序入口
App({
  // 全局数据
  globalData: {
    userInfo: null,
    token: null,
    baseUrl: 'http://localhost:3000/api'  // 开发环境地址，生产环境需修改
  },

  // 小程序启动时执行
  onLaunch() {
    // 检查本地存储的 token
    const token = wx.getStorageSync('token');
    if (token) {
      this.globalData.token = token;
    }

    // 检查更新
    this.checkUpdate();
  },

  // 检查小程序更新
  checkUpdate() {
    if (wx.canIUse('getUpdateManager')) {
      const updateManager = wx.getUpdateManager();
      updateManager.onUpdateReady(() => {
        wx.showModal({
          title: '更新提示',
          content: '新版本已经准备好，是否重启应用？',
          success(res) {
            if (res.confirm) {
              updateManager.applyUpdate();
            }
          }
        });
      });
    }
  },

  // 检查登录状态，未登录则跳转登录
  checkLogin() {
    if (!this.globalData.token) {
      wx.navigateTo({ url: '/pages/index/index' });
      return false;
    }
    return true;
  },

  // 设置登录信息
  setLoginInfo(token, userInfo) {
    this.globalData.token = token;
    this.globalData.userInfo = userInfo;
    wx.setStorageSync('token', token);
    wx.setStorageSync('userInfo', userInfo);
  },

  // 清除登录信息
  clearLoginInfo() {
    this.globalData.token = null;
    this.globalData.userInfo = null;
    wx.removeStorageSync('token');
    wx.removeStorageSync('userInfo');
  }
});

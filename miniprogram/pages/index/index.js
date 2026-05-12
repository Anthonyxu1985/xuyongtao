// pages/index/index.js - 首页
const api = require('../../services/api');
const util = require('../../utils/util');

Page({
  data: {
    searchKeyword: '',
    categories: [
      { id: 0, name: '全部' },
      { id: 1, name: '健身' },
      { id: 2, name: '瑜伽' },
      { id: 3, name: '亲子' },
      { id: 4, name: '艺术' },
      { id: 5, name: '养生' }
    ],
    currentCategory: 0,
    courseList: [],
    page: 1,
    pageSize: 10,
    hasMore: true,
    loading: false,
    refreshing: false
  },

  onLoad() {
    this.loadCourses();
  },

  onPullDownRefresh() {
    this.setData({ page: 1, hasMore: true, courseList: [] });
    this.loadCourses().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadCourses();
    }
  },

  // 加载课程列表
  async loadCourses() {
    if (this.data.loading) return;
    this.setData({ loading: true });

    try {
      const params = {
        page: this.data.page,
        page_size: this.data.pageSize
      };

      if (this.data.currentCategory > 0) {
        params.category_id = this.data.currentCategory;
      }

      if (this.data.searchKeyword) {
        params.keyword = this.data.searchKeyword;
      }

      const result = await api.getCourseList(params);

      const newList = result.list.map(item => ({
        ...item,
        start_time_formatted: util.formatDate(item.start_time, 'MM-DD HH:mm'),
        price_formatted: util.formatPrice(item.price),
        is_full: item.available_slots <= 0,
        slots_percent: util.getSlotsPercent(item),
        cover_url: item.cover_images && item.cover_images[0] ? item.cover_images[0] : ''
      }));

      this.setData({
        courseList: this.data.page === 1 ? newList : [...this.data.courseList, ...newList],
        hasMore: this.data.page < result.total_pages,
        page: this.data.page + 1,
        loading: false
      });
    } catch (err) {
      console.error('加载课程失败:', err);
      this.setData({ loading: false });
    }
  },

  // 搜索输入
  onSearchInput(e) {
    this.setData({ searchKeyword: e.detail.value });
  },

  // 搜索提交
  onSearch() {
    this.setData({ page: 1, hasMore: true, courseList: [] });
    this.loadCourses();
  },

  // 切换分类
  onCategoryTap(e) {
    const categoryId = e.currentTarget.dataset.id;
    this.setData({
      currentCategory: categoryId,
      page: 1,
      hasMore: true,
      courseList: []
    });
    this.loadCourses();
  },

  // 点击课程卡片
  onCourseTap(e) {
    const courseId = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/course/detail/detail?id=${courseId}` });
  },

  // 微信登录
  async onLoginTap() {
    try {
      const loginRes = await wx.login();
      if (loginRes.code) {
        const result = await api.wechatLogin(loginRes.code);
        const app = getApp();
        app.setLoginInfo(result.token, result.user);
        util.showSuccess('登录成功');
        this.setData({ userInfo: result.user });
      }
    } catch (err) {
      util.showError('登录失败，请重试');
    }
  }
});

const { createTabBarPageOptions } = require('../../utils/common.js');
const auth = require('../../utils/auth.js');
const API = require('../../utils/api.js');

const CATEGORIES = [
  { key: 'suggestion', icon: '💡', name: '共创建议' },
  { key: 'feature', icon: '🛠️', name: '功能需求' },
  { key: 'cooperate', icon: '🤝', name: '合作洽谈' },
  { key: 'join', icon: '🚀', name: '加入我们' }
];

Page(createTabBarPageOptions({
  data: {
    currentTab: 'me',
    categories: CATEGORIES,
    selectedCategory: '',
    feedbackContent: '',
    canSubmit: false,
    showLoginGuide: false
  },

  onLoad() {
    if (!auth.isLoggedIn()) {
      this.setData({ showLoginGuide: true });
    }
  },

  closeLoginGuide() {
    this.setData({ showLoginGuide: false });
    wx.navigateBack();
  },

  goToLogin() {
    this.setData({ showLoginGuide: false });
    wx.reLaunch({ url: '/pages/seventispace/seventispace' });
  },

  onClickBack() {
    wx.vibrateShort({ type: 'light' });
    wx.navigateBack();
  },

  selectCategory(e) {
    wx.vibrateShort({ type: 'light' });
    const key = e.currentTarget.dataset.key;
    this.setData({ selectedCategory: key }, () => this.checkCanSubmit());
  },

  onContentInput(e) {
    this.setData({ feedbackContent: e.detail.value }, () => this.checkCanSubmit());
  },

  checkCanSubmit() {
    const canSubmit = this.data.selectedCategory && this.data.feedbackContent.trim().length >= 10;
    if (this.data.canSubmit !== canSubmit) {
      this.setData({ canSubmit });
    }
  },

  submitFeedback() {
    if (!this.data.canSubmit) return;

    if (!this.data.selectedCategory) {
      wx.showToast({ title: '请选择类型', icon: 'none' });
      return;
    }

    if (this.data.feedbackContent.trim().length < 10) {
      wx.showToast({ title: '请至少输入10个字', icon: 'none' });
      return;
    }

    const qikeId = auth.getQikeId();
    if (!qikeId) {
      this.setData({ showLoginGuide: true });
      return;
    }

    wx.showLoading({ title: '提交中...' });

    API.submitCoCreateFeedback(qikeId, this.data.selectedCategory, this.data.feedbackContent.trim())
      .then(res => {
        wx.hideLoading();
        if (res.code === 0) {
          wx.showModal({
            title: '反馈已提交',
            content: '感谢你的建议！我们会在三个工作日内通过小程序消息和邮件回复你。',
            showCancel: false,
            confirmText: '知道了',
            confirmColor: '#45b5a3',
            success: () => {
              this.setData({
                selectedCategory: '',
                feedbackContent: '',
                canSubmit: false
              });
            }
          });
        } else {
          wx.showToast({ title: res.msg || '提交失败，请重试', icon: 'none' });
        }
      })
      .catch(err => {
        wx.hideLoading();
        wx.showToast({ title: '网络异常，请检查连接后重试', icon: 'none' });
      });
  }
}));

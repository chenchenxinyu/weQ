const { createTabBarPageOptions } = require('../../utils/common.js');
const auth = require('../../utils/auth.js');
const API = require('../../utils/api.js');

const CATEGORIES = [
  { key: 'emotion', icon: '💬', name: '情绪陪伴' },
  { key: 'career', icon: '💼', name: '职场经验' },
  { key: 'info', icon: '📚', name: '信息资源' },
  { key: 'side', icon: '🎯', name: '副业实践' },
  { key: 'plan', icon: '🧠', name: '规划思维' },
  { key: 'listen', icon: '👂', name: '倾听能力' },
  { key: 'startup', icon: '🚀', name: '创业经历' },
  { key: 'industry', icon: '🔍', name: '行业洞察' }
];

Page(createTabBarPageOptions({
  data: {
    categories: CATEGORIES,
    selectedCategory: '',
    applicationContent: '',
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
    this.setData({ applicationContent: e.detail.value }, () => this.checkCanSubmit());
  },

  checkCanSubmit() {
    const canSubmit = this.data.selectedCategory && this.data.applicationContent.trim().length >= 10;
    if (this.data.canSubmit !== canSubmit) {
      this.setData({ canSubmit });
    }
  },

  submitApplication() {
    if (!this.data.canSubmit) return;

    if (!this.data.selectedCategory) {
      wx.showToast({ title: '请选择擅长领域', icon: 'none' });
      return;
    }

    if (this.data.applicationContent.trim().length < 10) {
      wx.showToast({ title: '请至少输入10个字', icon: 'none' });
      return;
    }

    const qikeId = auth.getQikeId();
    if (!qikeId) {
      this.setData({ showLoginGuide: true });
      return;
    }

    wx.showLoading({ title: '提交中...' });

    API.submitVolunteerApplication(qikeId, this.data.selectedCategory, this.data.applicationContent.trim())
      .then(res => {
        wx.hideLoading();
        if (res.code === 0) {
          wx.showModal({
            title: '申请已提交',
            content: '感谢你的热情！我们会在3个工作日内通过小程序消息和邮件与你联系。',
            showCancel: false,
            confirmText: '知道了',
            confirmColor: '#45b5a3',
            success: () => {
              this.setData({
                selectedCategory: '',
                applicationContent: '',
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

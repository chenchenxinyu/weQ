const { createTabBarPageOptions } = require('../../utils/common.js');
const auth = require('../../utils/auth.js');
const API = require('../../utils/api.js');

const CATEGORIES = [
  { key: 'staff', name: '工作人员不良行为' },
  { key: 'member', name: '柒客不良行为' },
  { key: 'activity', name: '活动未达预期' },
  { key: 'other', name: '其他' }
];

Page(createTabBarPageOptions({
  data: {
    currentTab: 'me',
    categories: CATEGORIES,
    selectedCategory: '',
    reportContent: '',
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
    this.setData({ reportContent: e.detail.value }, () => this.checkCanSubmit());
  },

  checkCanSubmit() {
    const canSubmit = this.data.selectedCategory && this.data.reportContent.trim().length >= 10;
    if (this.data.canSubmit !== canSubmit) {
      this.setData({ canSubmit });
    }
  },

  submitReport() {
    if (!this.data.canSubmit) return;

    if (!this.data.selectedCategory) {
      wx.showToast({ title: '请选择举报类型', icon: 'none' });
      return;
    }

    if (this.data.reportContent.trim().length < 10) {
      wx.showToast({ title: '请至少输入10个字', icon: 'none' });
      return;
    }

    const qikeId = auth.getQikeId();
    if (!qikeId) {
      this.setData({ showLoginGuide: true });
      return;
    }

    wx.showLoading({ title: '提交中...' });

    API.submitReport(qikeId, this.data.selectedCategory, this.data.reportContent.trim())
      .then(res => {
        wx.hideLoading();
        if (res.code === 0) {
          wx.showModal({
            title: '举报已提交',
            content: '感谢你的反馈！我们会在三个工作日内通过小程序消息和邮件回复处理结果。',
            showCancel: false,
            confirmText: '知道了',
            confirmColor: '#45b5a3',
            success: () => {
              this.setData({
                selectedCategory: '',
                reportContent: '',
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

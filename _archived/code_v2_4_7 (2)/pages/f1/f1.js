const { createTabBarPageOptions, navigateTo } = require('../../utils/common.js');
const { CATEGORY_MAP } = require('../../utils/constants.js');
const auth = require('../../utils/auth.js');
const API = require('../../utils/api.js');

Page(createTabBarPageOptions({
  data: {
    selectedCategory: '',
    selectedCategoryText: '',
    showSendPopup: false,
    showInAppSend: false,
    categoryIcon: '',
    categoryColor: '',
    categoryColorEnd: '',
    messageContent: '',
    preferredSendMethod: 'in_app',
    currentTab: 'f1',
    currentDate: '',
    showPopup: false,
    showLoginGuide: false,
    scrollIntoView: ''
  },

  onLoad() {
    const preferredMethod = wx.getStorageSync('harborPreferredSendMethod');
    if (preferredMethod) {
      this.setData({ preferredSendMethod: preferredMethod });
    }
  },

  checkLogin() {
    return auth.isLoggedIn();
  },

  showLoginGuidePopup() {
    this.setData({ showLoginGuide: true });
  },

  closeLoginGuide() {
    this.setData({ showLoginGuide: false });
  },

  goToLogin() {
    this.setData({ showLoginGuide: false });
    wx.reLaunch({ url: '/pages/seventispace/seventispace' });
  },

  onClickBack() {
    wx.vibrateShort({ type: 'light' });
    wx.navigateBack();
  },

  onClickF1_1() {
    wx.vibrateShort({ type: 'light' });
    if (!this.checkLogin()) {
      this.showLoginGuidePopup();
      return;
    }
    navigateTo('/pages/f1_1/f1_1');
  },

  selectCategory(e) {
    wx.vibrateShort({ type: 'light' });
    const category = e.currentTarget.dataset.category;
    const info = CATEGORY_MAP[category];
    this.setData({
      selectedCategory: category,
      selectedCategoryText: info.name,
      categoryIcon: info.icon,
      categoryColor: info.color,
      categoryColorEnd: info.colorEnd
    });
  },

  onSubmitBtn() {
    wx.vibrateShort({ type: 'light' });
    if (!this.data.selectedCategory) return;
    if (!this.checkLogin()) {
      this.showLoginGuidePopup();
      return;
    }
    this.setData({ showSendPopup: true });
  },

  closeSendPopup() {
    this.setData({ showSendPopup: false });
  },

  closeInAppSend() {
    this.setData({ showInAppSend: false });
  },

  stopBubble() {},

  onSelectInApp() {
    wx.vibrateShort({ type: 'light' });
    wx.setStorageSync('harborPreferredSendMethod', 'in_app');
    this.setData({
      showSendPopup: false,
      showInAppSend: true,
      preferredSendMethod: 'in_app'
    });
  },

  onSelectCopyEmail() {
    wx.vibrateShort({ type: 'light' });
    wx.setStorageSync('harborPreferredSendMethod', 'copy_email');
    this.setData({
      preferredSendMethod: 'copy_email'
    });
    const email = 'sevenTICare@163.com';
    wx.setClipboardData({
      data: email,
      success: () => {
        wx.showModal({
          title: '邮箱已复制',
          content: `sevenTICare@163.com\n\n请打开你的邮件App，粘贴此邮箱地址发送邮件。\n\n发送时建议备注你的柒客ID和选择分类「${this.data.selectedCategoryText}」，方便我们快速处理。`,
          confirmText: '去发送',
          cancelText: '知道了',
          confirmColor: this.data.categoryColor,
          success: (res) => {
            if (res.confirm) {
              wx.showToast({ title: '请前往邮件App发送', icon: 'none' });
            }
          }
        });
      }
    });
    this.setData({ showSendPopup: false });
  },

  onContentInput(e) {
    this.setData({ messageContent: e.detail.value });
  },

  onInputFocus() {
    this.setData({ scrollIntoView: 'input-area' });
  },

  onInputBlur() {
    this.setData({ scrollIntoView: '' });
  },

  confirmSend() {
    if (!this.data.messageContent.trim()) {
      wx.showToast({ title: '请输入内容', icon: 'none' });
      return;
    }

    const qikeId = auth.getQikeId();
    if (!qikeId) {
      this.showLoginGuidePopup();
      return;
    }

    wx.showLoading({ title: '发送中...' });

    API.sendHarborMessage(qikeId, this.data.selectedCategory, this.data.messageContent.trim())
      .then(res => {
        wx.hideLoading();
        if (res.code === 0) {
          wx.showToast({ title: '发送成功', icon: 'success' });
          this.setData({
            showInAppSend: false,
            messageContent: '',
            selectedCategory: '',
            selectedCategoryText: ''
          });
        } else {
          wx.showToast({ title: res.msg || '发送失败', icon: 'none' });
        }
      })
      .catch(err => {
        wx.hideLoading();
        wx.showToast({ title: '网络异常，请检查连接后重试', icon: 'none' });
      });
  }
}));

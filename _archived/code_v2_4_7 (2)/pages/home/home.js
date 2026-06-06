const { navigateTo, switchTab } = require('../../utils/common.js');
const auth = require('../../utils/auth.js');
const API = require('../../utils/api.js');

Page({
  data: {
    currentTab: 'home',
    showPopup: false,
    currentDate: '',
    unreadCount: 0
  },

  onLoad() {
    const { getCurrentDate } = require('../../utils/common.js');
    this.setData({ currentDate: getCurrentDate() });
  },

  onShow() {
    if (!auth.isLoggedIn()) {
      wx.reLaunch({ url: '/pages/seventispace/seventispace' });
      return;
    }
    this.loadUnreadCount();
  },

  loadUnreadCount() {
    const qikeId = auth.getQikeId();
    if (!qikeId) return;

    API.getUnreadCount(qikeId).then(res => {
      if (res && res.code === 0) {
        this.setData({ unreadCount: res.unread_count || 0 });
      }
    }).catch(() => {
      this.setData({ unreadCount: 0 });
    });
  },

  onShareAppMessage() {
    return {};
  },

  switchTab(e) {
    const tab = e.detail?.tab || e.currentTarget.dataset.tab;
    switchTab(tab);
  },

  showPopup() {
    this.setData({ showPopup: true });
  },

  hidePopup() {
    this.setData({ showPopup: false });
  },

  onClickF1() {
    navigateTo('/pages/f1/f1');
  },

  onClickF2() {
    navigateTo('/pages/f2/f2');
  },

  onClickF3() {
    navigateTo('/pages/f3/f3');
  },

  onClickF4() {
    navigateTo('/pages/f4/f4');
  },

  onGoMessages() {
    navigateTo('/pages/messages/messages');
  }
});

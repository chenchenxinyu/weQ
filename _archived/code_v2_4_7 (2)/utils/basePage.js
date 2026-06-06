const auth = require('./auth.js');
const { getCurrentDate, switchTab } = require('./common.js');

const basePage = {
  initTabBarPage(options = {}) {
    const defaultData = {
      currentTab: 'home',
      showPopup: false,
      currentDate: getCurrentDate()
    };
    return {
      data: { ...defaultData, ...options.data },
      onShareAppMessage() { return {}; },
      onTabSwitch(e) { switchTab(e.detail.tab); },
      showPopup() { this.setData({ showPopup: true }); },
      hidePopup() { this.setData({ showPopup: false }); },
      switchTab(e) {
        const tab = e.currentTarget.dataset.tab || (e.detail && e.detail.tab);
        switchTab(tab);
      },
      ...options
    };
  },

  checkLoginAndRedirect() {
    if (!auth.isLoggedIn()) {
      wx.reLaunch({ url: '/pages/seventispace/seventispace' });
      return false;
    }
    return true;
  },

  guardLogin(callback) {
    if (!auth.isLoggedIn()) {
      wx.reLaunch({ url: '/pages/seventispace/seventispace' });
      return false;
    }
    if (callback) callback();
    return true;
  }
};

module.exports = basePage;
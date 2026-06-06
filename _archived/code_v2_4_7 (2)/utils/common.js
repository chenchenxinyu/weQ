const { TAB_MAP } = require('./constants.js');

function navigateBack() {
  wx.navigateBack({
    fail: function() {
      wx.switchTab({ url: TAB_MAP.home });
    }
  });
}

function navigateTo(url) {
  if (!url) {
    return;
  }
  wx.navigateTo({
    url: url,
    fail: function() {
      wx.redirectTo({
        url: url,
        fail: function() {
          wx.showToast({ title: '页面跳转失败', icon: 'none' });
        }
      });
    }
  });
}

function switchTab(tab) {
  const url = TAB_MAP[tab];
  if (url) {
    wx.reLaunch({ url });
  }
}

function getCurrentDate() {
  const now = new Date();
  const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  return `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 · ${weekdays[now.getDay()]}`;
}

function createTabBarPageOptions(options = {}) {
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
}

const COLORS = {
  primary: '#e05d4a',
  primaryLight: '#f7a072',
  secondary: '#5b9bd5',
  tertiary: '#45b5a3',
  text: { primary: '#1a1a1a', secondary: '#2a2a2a', tertiary: '#646478' },
  background: { primary: '#f7f6f2', white: '#ffffff' }
};

module.exports = {
  navigateBack,
  navigateTo,
  switchTab,
  getCurrentDate,
  createTabBarPageOptions,
  COLORS,
  TAB_MAP
};
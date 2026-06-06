const auth = require('../../utils/auth.js');
const registrationStore = require('../../utils/registration.js');
const { COMMUNITY_VALUES } = require('../../utils/constants.js');

Page({
  data: {
    items: COMMUNITY_VALUES,
  },

  onShareAppMessage() {
    return {};
  },

  onLoad() {
    if (auth.isLoggedIn()) {
      wx.reLaunch({ url: '/pages/home/home' });
    }
  },

  onShow() {
    if (auth.isLoggedIn()) {
      wx.reLaunch({ url: '/pages/home/home' });
    }
  },

  onClick() {
    registrationStore.clear();
    wx.navigateTo({ url: '/pages/q1/q1' });
  },

  onClick_1() {
    wx.navigateTo({ url: '/pages/sign/sign' });
  }
});

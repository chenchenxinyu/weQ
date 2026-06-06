const auth = require('./utils/auth.js');
const registrationStore = require('./utils/registration.js');

App({
  onLaunch() {
    this.initGlobalData();
    this.checkLoginState();
  },

  onShow() {
    if (auth.isLoggedIn()) {
      auth.refreshLoginStatus().then(valid => {
        if (!valid) {
          this.clearUserInfo();
        }
      }).catch(() => {});
    }
  },

  initGlobalData() {
    const userInfo = wx.getStorageSync('userInfo');
    const hasQikeId = wx.getStorageSync('hasQikeId') || false;

    this.globalData = {
      userInfo: userInfo || null,
      hasQikeId: hasQikeId,
      isLoggedIn: !!userInfo && auth.isLoggedIn()
    };
  },

  checkLoginState() {
    if (auth.isLoggedIn()) {
      this.globalData.isLoggedIn = true;
      auth.fetchUserInfo().then(userInfo => {
        if (userInfo) {
          this.setUserInfo(userInfo);
        }
      }).catch(() => {});
    } else {
      this.clearUserInfo();
    }
  },

  setUserInfo(userInfo) {
    if (userInfo.qikeId && !userInfo.qike_id) {
      userInfo.qike_id = userInfo.qikeId;
    }
    if (userInfo.avatarEmoji && !userInfo.avatar_emoji) {
      userInfo.avatar_emoji = userInfo.avatarEmoji;
    }
    if (userInfo.flowerName && !userInfo.flower_name) {
      userInfo.flower_name = userInfo.flowerName;
    }
    this.globalData.userInfo = userInfo;
    this.globalData.isLoggedIn = true;
    this.globalData.hasQikeId = !!(userInfo && (userInfo.qike_id || userInfo.qikeId));
    wx.setStorageSync('userInfo', userInfo);
    if (this.globalData.hasQikeId) {
      wx.setStorageSync('hasQikeId', true);
    }
  },

  setHasQikeId(hasQikeId) {
    this.globalData.hasQikeId = hasQikeId;
    wx.setStorageSync('hasQikeId', hasQikeId);
  },

  clearUserInfo() {
    this.globalData.userInfo = null;
    this.globalData.isLoggedIn = false;
    this.globalData.hasQikeId = false;
    wx.removeStorageSync('userInfo');
    wx.removeStorageSync('hasQikeId');
  },

  getAuth() {
    return auth;
  },

  getRegistrationStore() {
    return registrationStore;
  },

  globalData: {
    userInfo: null,
    hasQikeId: false,
    isLoggedIn: false
  }
})

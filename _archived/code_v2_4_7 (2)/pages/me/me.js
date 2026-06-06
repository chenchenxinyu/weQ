const app = getApp();
const { navigateTo, switchTab } = require('../../utils/common.js');
const auth = require('../../utils/auth.js');
const API = require('../../utils/api.js');
const { ANIMAL_LABELS } = require('../../utils/constants.js');

Page({
  data: {
    currentTab: 'me',
    showPopup: false,
    currentDate: '',
    userInfo: null,
    isLoading: true,
    userAvatar: '🧽',
    userAvatarUrl: '',
    flowerName: '钛青春',
    animalLabel: '',
    birthdayDate: ''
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
    this.loadUserInfo();
  },

  loadUserInfo() {
    this.setData({ isLoading: true });

    const userInfo = app.globalData.userInfo || {};
    const qikeId = auth.getQikeId();

    let displayInfo = { ...userInfo };
    if (userInfo.qikeId && !userInfo.qike_id) {
      displayInfo.qike_id = userInfo.qikeId;
    }
    if (!displayInfo.qike_id && qikeId) {
      displayInfo = { ...displayInfo, qike_id: qikeId };
    }

    const userAvatar = displayInfo.avatar_emoji || displayInfo.avatar || '🧽';
    const userAvatarUrl = displayInfo.avatar_url || '';
    const flowerName = displayInfo.flower_name || displayInfo.flowerName || '钛青春';
    const animalLabel = ANIMAL_LABELS[displayInfo.animal] || '';

    let birthdayDate = '';
    const createTime = displayInfo.create_time || displayInfo.created_at || '';
    if (createTime) {
      birthdayDate = createTime.substring(0, 10);
    }

    this.setData({
      userInfo: displayInfo,
      userAvatar: userAvatar,
      userAvatarUrl: userAvatarUrl,
      flowerName: flowerName,
      animalLabel: animalLabel,
      birthdayDate: birthdayDate,
      isLoading: false
    });

    app.setHasQikeId(!!qikeId);

    if (qikeId && !birthdayDate) {
      this.fetchUserInfoFromServer(qikeId);
    }
  },

  async fetchUserInfoFromServer(qikeId) {
    try {
      const result = await API.getUserInfo(qikeId);
      if (result.data || result.userInfo || result.user) {
        const serverUserInfo = result.data || result.userInfo || result.user;
        const createTime = serverUserInfo.create_time || serverUserInfo.created_at || '';
        const birthdayDate = createTime.substring(0, 10);
        if (birthdayDate) {
          const updatedInfo = { ...app.globalData.userInfo, ...serverUserInfo };
          app.setUserInfo(updatedInfo);
          this.setData({
            userInfo: updatedInfo,
            birthdayDate: birthdayDate
          });
        }
      }
    } catch (error) {
    }
  },

  onShareAppMessage() {
    return {};
  },

  switchTab(e) {
    const tab = e.detail?.tab || e.currentTarget.dataset.tab;
    switchTab(tab);
  },

  showPopup() {
    wx.vibrateShort({ type: 'light' });
    this.setData({ showPopup: true });
  },

  hidePopup() {
    this.setData({ showPopup: false });
  },

  onClickCard() {
    wx.vibrateShort({ type: 'light' });
    navigateTo('/pages/m4/m4');
  },

  onClickM1() {
    wx.vibrateShort({ type: 'light' });
    navigateTo('/pages/m1/m1');
  },

  onClickM2() {
    wx.vibrateShort({ type: 'light' });
    navigateTo('/pages/m2/m2');
  },

  onClickM3() {
    wx.vibrateShort({ type: 'light' });
    navigateTo('/pages/m3/m3');
  },

  onClickM4() {
    wx.vibrateShort({ type: 'light' });
    navigateTo('/pages/m4/m4');
  },

  onClickM5() {
    wx.vibrateShort({ type: 'light' });
    navigateTo('/pages/m5/m5');
  },

  onClickLogout() {
    wx.vibrateShort({ type: 'light' });
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          auth.logout();
        }
      }
    });
  }
});

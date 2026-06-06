const { request, getBaseUrl } = require('../../utils/request.js');

Page({
  data: {
    points: 0,
    currentLevel: 1
  },

  onLoad() {
    this.loadUserData();
  },

  onBack() {
    wx.navigateBack();
  },

  loadUserData() {
    const userInfo = wx.getStorageSync('userInfo');
    if (!userInfo || !userInfo.qike_id) return;

    request({
      url: `${getBaseUrl()}/get_points`,
      method: 'POST',
      data: { qike_id: userInfo.qike_id }
    }).then(res => {
      if (res.code === 0) {
        const points = res.points || 0;
        let currentLevel = 1;
        if (points >= 77) currentLevel = 4;
        else if (points >= 27) currentLevel = 3;
        else if (points >= 7) currentLevel = 2;
        
        this.setData({ points, currentLevel });
      }
    });
  }
});

const { createTabBarPageOptions } = require('../../utils/common.js');

Page(createTabBarPageOptions({
  data: {
    currentTab: 'me'
  },

  onClickBack() {
    wx.vibrateShort({ type: 'light' });
    wx.navigateBack();
  }
}));
const QInput = require('../../behaviors/q-input.js');
const { navigateTo } = require('../../utils/common.js');
const registrationStore = require('../../utils/registration.js');

Page({
  behaviors: [QInput],

  field: 'nickname',
  nextPage: '/pages/q3/q3',
  placeholder: '请输入你的昵称...',

  onLoad() {
    this._initInput();
  },

  onShareAppMessage() {
    return {};
  },

  onClick() {
    wx.navigateBack();
  },

  onClick_1() {
    if (!this.data.canNext) {
      wx.showToast({ title: this.validateMsg || '请填写内容', icon: 'none' });
      return;
    }
    registrationStore.update(this.field, this.data.inputValue.trim());
    navigateTo(this.nextPage);
  }
});
const QInput = require('../../behaviors/q-input.js');
const { navigateTo } = require('../../utils/common.js');
const registrationStore = require('../../utils/registration.js');

Page({
  behaviors: [QInput],

  field: 'proud_quality',
  nextPage: '/pages/q14/q14',
  placeholder: '用一两句话描述即可...',
  validateMsg: '请至少输入2个字',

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
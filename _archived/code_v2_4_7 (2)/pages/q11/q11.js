const QSelect = require('../../behaviors/q-select.js');
const registrationStore = require('../../utils/registration.js');
const { navigateTo } = require('../../utils/common.js');

Page({
  behaviors: [QSelect],

  data: {
    options: [
      { label: '会，焦虑与期待并存，总的来说是向好的', value: 'anxious_but_positive', icon: '🌅' },
      { label: '会，想的多，做的少，焦虑感更重一些', value: 'anxious_and_passive', icon: '🌧️' },
      { label: '不会，比较有节奏感，会主动做出调整', value: 'calm_and_adaptive', icon: '🌿' },
      { label: '不会，我对未来有清晰的方向和规划', value: 'calm_and_confident', icon: '☀️' }
    ]
  },

  field: 'different_mood',
  nextPage: '/pages/q12/q12',

  onLoad() {
    this._initSelection();
  },

  onShareAppMessage() {
    return {};
  },

  onClick() {
    wx.navigateBack();
  },

  onClick_1() {
    if (!this.data.canNext) {
      wx.showToast({ title: '请选择一个选项', icon: 'none' });
      return;
    }
    const selected = this.data.options[this.data.selectedIndex];
    registrationStore.update(this.field, selected.value);
    navigateTo(this.nextPage);
  }
});
const QSelect = require('../../behaviors/q-select.js');
const registrationStore = require('../../utils/registration.js');
const { navigateTo } = require('../../utils/common.js');

Page({
  behaviors: [QSelect],

  data: {
    options: [
      { label: '爱国、爱党、爱社会', value: 'love_country', icon: '🇨🇳' },
      { label: '追求独立思想，不被定义', value: 'independent_thinking', icon: '🧠' },
      { label: '遵纪守法，履行公民义务', value: 'law_abiding', icon: '⚖️' },
      { label: '我爱我身边的人', value: 'love_people', icon: '❤️' }
    ]
  },

  field: 'political',
  nextPage: '/pages/q13/q13',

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
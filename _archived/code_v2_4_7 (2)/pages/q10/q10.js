const QSelect = require('../../behaviors/q-select.js');
const registrationStore = require('../../utils/registration.js');
const { navigateTo } = require('../../utils/common.js');

Page({
  behaviors: [QSelect],

  data: {
    options: [
      { label: '坚守本心，专注自我成长，不被裹挟', value: 'stay_focused', icon: '🧘' },
      { label: '会感到焦虑，但在努力明确自身节奏，只和过去的自己比较', value: 'anxious_but_trying', icon: '💪' },
      { label: '感到焦虑却又无能为力，想要换个环境或者外部引导', value: 'helpless', icon: '🌊' }
    ]
  },

  field: 'inner_feel',
  nextPage: '/pages/q11/q11',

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
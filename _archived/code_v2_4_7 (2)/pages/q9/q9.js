const QSelect = require('../../behaviors/q-select.js');
const registrationStore = require('../../utils/registration.js');
const { navigateTo } = require('../../utils/common.js');

Page({
  behaviors: [QSelect],

  data: {
    options: [
      { label: '非常清晰，这个点我可以更轻松的掌握和创新', value: 'very_clear', icon: '✨' },
      { label: '模糊清楚，知道大体类型和方向，还在探索中', value: 'somewhat_clear', icon: '🔍' },
      { label: '暂不清晰，但正在寻找的路上', value: 'seeking', icon: '🚶' },
      { label: '从没认真回顾思考过这个问题', value: 'never_considered', icon: '💭' }
    ]
  },

  field: 'know_skill',
  nextPage: '/pages/q10/q10',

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
const QSelect = require('../../behaviors/q-select.js');
const registrationStore = require('../../utils/registration.js');
const { navigateTo } = require('../../utils/common.js');

Page({
  behaviors: [QSelect],

  data: {
    options: [
      { label: '热爱，且对自己有较为清晰的规划，正在路上', value: 'clear_and_passionate', icon: '🔥' },
      { label: '喜欢，但还没想清楚具体方向', value: 'like_but_confused', icon: '🌱' },
      { label: '谈不上喜欢，但能认真对待，逼自己做好', value: 'not_like_but_responsible', icon: '💪' },
      { label: '无感，做一天和尚撞一天钟', value: 'indifferent', icon: '😐' }
    ]
  },

  field: 'know_like',
  nextPage: '/pages/q9/q9',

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
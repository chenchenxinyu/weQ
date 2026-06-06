const QSelect = require('../../behaviors/q-select.js');
const registrationStore = require('../../utils/registration.js');
const { navigateTo } = require('../../utils/common.js');

Page({
  behaviors: [QSelect],

  data: {
    options: [
      { label: '想救助小鸟，但碍于时间、地点、金钱等无法收养，只得将其放置在一个更舒服安全的地方', value: 'place_safely', icon: '🏠' },
      { label: '担心自己处理不好，在旁边观察，不打扰也不伤害', value: 'observe', icon: '👀' },
      { label: '尊重小鸟命运，因为即便努力也无法改变宿命', value: 'respect_fate', icon: '🙏' },
      { label: '尝试借助他人的力量帮助小鸟，发布帖子或者在网络上寻找帮助', value: 'seek_help', icon: '🤝' }
    ]
  },

  field: 'cannot_accept',
  nextPage: '/pages/q6/q6',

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
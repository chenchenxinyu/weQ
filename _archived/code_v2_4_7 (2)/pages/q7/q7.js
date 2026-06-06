const QSelect = require('../../behaviors/q-select.js');
const registrationStore = require('../../utils/registration.js');
const { navigateTo } = require('../../utils/common.js');

Page({
  behaviors: [QSelect],

  data: {
    options: [
      { label: '机会是有限的，优胜劣汰，弱肉强食是世界的法则，需要灵活处理', value: 'competition_first', icon: '⚔️' },
      { label: '讨厌竞争，独善其身很舒服，过好自己', value: 'avoid_competition', icon: '🌿' },
      { label: '和对的人合作，互相成就，一起变好是最舒服的，竞争大多是内耗', value: 'cooperation', icon: '🤝' },
      { label: '蛋糕是在变化的，竞争是个伪命题，并非你多我少', value: 'grow_together', icon: '🌊' }
    ]
  },

  field: 'competition_view',
  nextPage: '/pages/q8/q8',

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
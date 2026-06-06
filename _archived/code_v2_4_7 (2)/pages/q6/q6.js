const QSelect = require('../../behaviors/q-select.js');
const registrationStore = require('../../utils/registration.js');
const { navigateTo } = require('../../utils/common.js');

Page({
  behaviors: [QSelect],

  data: {
    options: [
      { label: '结伴渡海的企鹅', value: 'penguin', icon: '🐧' },
      { label: '不逐喧嚣的萤火虫', value: 'firefly', icon: '✨' },
      { label: '一丝不苟的喜鹊', value: 'magpie', icon: '🐦' },
      { label: '步步攀登的岩羊', value: 'ibex', icon: '🐐' },
      { label: '热烈鲜活的太阳鸟', value: 'sunbird', icon: '🦜' },
      { label: '一身正气的丹顶鹤', value: 'crane', icon: '🦩' },
      { label: '不可预测的狐狸', value: 'fox', icon: '🦊' }
    ]
  },

  field: 'animal',
  nextPage: '/pages/q7/q7',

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
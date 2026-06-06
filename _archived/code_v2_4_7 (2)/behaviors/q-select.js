const { navigateTo } = require('../utils/common.js');
const registrationStore = require('../utils/registration.js');

module.exports = Behavior({
  definitions: {
    field: '',
    nextPage: '',
    questionText: '',
    subText: '',
    category: ''
  },

  data: {
    selectedIndex: -1,
    canNext: false,
    options: []
  },

  methods: {
    onSelectItem(e) {
      const index = e.currentTarget.dataset.index;
      this.setData({ selectedIndex: index, canNext: true });
    },

    onClick_1() {
      if (!this.data.canNext) {
        wx.showToast({ title: '请选择一个选项', icon: 'none' });
        return;
      }
      const selected = this.data.options[this.data.selectedIndex];
      registrationStore.update(this.field, selected.value);
      navigateTo(this.nextPage);
    },

    _initSelection() {
      const saved = registrationStore.get(this.field);
      if (saved) {
        const index = this.data.options.findIndex(item => item.value === saved);
        if (index >= 0) {
          this.setData({ selectedIndex: index, canNext: true });
        }
      }
    }
  }
});
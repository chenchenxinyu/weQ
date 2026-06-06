const { navigateTo } = require('../utils/common.js');
const registrationStore = require('../utils/registration.js');

module.exports = Behavior({
  definitions: {
    field: '',
    nextPage: '',
    placeholder: '',
    validateFn: null,
    validateMsg: '请填写内容'
  },

  data: {
    inputValue: '',
    canNext: false
  },

  methods: {
    onInput(e) {
      const value = e.detail.value;
      let valid = value.trim().length > 0;
      if (this.validateFn) {
        valid = this.validateFn(value);
      }
      this.setData({ inputValue: value, canNext: valid });
    },

    onClick_1() {
      if (!this.data.canNext) {
        wx.showToast({ title: this.validateMsg, icon: 'none' });
        return;
      }
      registrationStore.update(this.field, this.data.inputValue.trim());
      navigateTo(this.nextPage);
    },

    _initInput() {
      const saved = registrationStore.get(this.field);
      if (saved) {
        let valid = saved.trim().length > 0;
        if (this.validateFn) {
          valid = this.validateFn(saved);
        }
        this.setData({ inputValue: saved, canNext: valid });
      }
    }
  }
});
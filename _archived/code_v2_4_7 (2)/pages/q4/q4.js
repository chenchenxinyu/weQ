const { navigateTo } = require('../../utils/common.js');
const registrationStore = require('../../utils/registration.js');

Page({
  data: {
    selectedYear: '',
    canNext: false,
    yearRows: []
  },

  onShareAppMessage() {
    return {};
  },

  onLoad() {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let year = currentYear; year >= 2010; year--) {
      years.push(year.toString());
    }
    const rowSize = 3;
    const yearRows = [];
    for (let i = 0; i < years.length; i += rowSize) {
      yearRows.push(years.slice(i, i + rowSize));
    }
    this.setData({ yearRows });

    const saved = registrationStore.get('enroll_year');
    if (saved) {
      this.setData({ selectedYear: saved, canNext: true });
    }
  },

  onClick() {
    wx.navigateBack();
  },

  onSelectYear(e) {
    const year = e.currentTarget.dataset.year;
    this.setData({
      selectedYear: year,
      canNext: true
    });
  },

  onClick_1() {
    if (!this.data.canNext) {
      wx.showToast({ title: '请选择入学年份', icon: 'none' });
      return;
    }
    registrationStore.update('enroll_year', this.data.selectedYear);
    navigateTo('/pages/q5/q5');
  }
});
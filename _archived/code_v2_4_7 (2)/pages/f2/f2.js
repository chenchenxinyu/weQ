const { createTabBarPageOptions } = require('../../utils/common.js');
const app = getApp();
const auth = require('../../utils/auth.js');

const INTERN_LINK = 'https://mqihemh042c.feishu.cn/share/base/form/shrcn69gsxKLQhxEcxwPXAJfhyf';

const QUALIFIED_KNOW_LIKE = ['clear_and_passionate', 'like_but_confused'];
const QUALIFIED_KNOW_SKILL = ['very_clear', 'somewhat_clear'];

Page(createTabBarPageOptions({
  data: {
    items: [null, null, null, null],
    internLink: INTERN_LINK,
    tagsQualified: false,
    knowLike: '',
    knowSkill: ''
  },

  onLoad() {
    this.loadUserTags();
  },

  onShow() {
    this.loadUserTags();
  },

  loadUserTags() {
    const userInfo = app.globalData.userInfo || {};
    const knowLike = userInfo.know_like || '';
    const knowSkill = userInfo.know_skill || '';

    const knowLikeQualified = QUALIFIED_KNOW_LIKE.includes(knowLike);
    const knowSkillQualified = QUALIFIED_KNOW_SKILL.includes(knowSkill);
    const qualified = knowLikeQualified || knowSkillQualified;

    this.setData({
      knowLike,
      knowSkill,
      tagsQualified: qualified
    });
  },

  onClickBack() {
    wx.vibrateShort({ type: 'light' });
    wx.navigateBack();
  },

  onCopyInternLink() {
    wx.vibrateShort({ type: 'light' });
    wx.setClipboardData({
      data: INTERN_LINK,
      success: () => {
        wx.showModal({
          title: '链接已复制',
          content: '请打开手机浏览器或飞书APP，粘贴链接后填写实习信息表',
          confirmText: '知道了',
          showCancel: false
        });
      }
    });
  },

  goToTagGuide() {
    wx.vibrateShort({ type: 'light' });
    wx.navigateTo({ url: '/pages/tag_guide/tag_guide' });
  }
}));

const app = getApp();
const auth = require('../../utils/auth.js');
const API = require('../../utils/api.js');

const KNOW_LIKE_OPTIONS = [
  { label: '热爱，且对自己有较为清晰的规划，正在路上', value: 'clear_and_passionate', icon: '🔥' },
  { label: '喜欢，但还没想清楚具体方向', value: 'like_but_confused', icon: '🌱' },
  { label: '谈不上喜欢，但能认真对待，逼自己做好', value: 'not_like_but_responsible', icon: '💪' },
  { label: '无感，做一天和尚撞一天钟', value: 'indifferent', icon: '😐' }
];

const KNOW_SKILL_OPTIONS = [
  { label: '非常清晰，这个点我可以更轻松的掌握和创新', value: 'very_clear', icon: '✨' },
  { label: '模糊清楚，知道大体类型和方向，还在探索中', value: 'somewhat_clear', icon: '🔍' },
  { label: '暂不清晰，但正在寻找的路上', value: 'seeking', icon: '🚶' },
  { label: '从没认真回顾思考过这个问题', value: 'never_considered', icon: '💭' }
];

const QUALIFIED_VALUES = ['clear_and_passionate', 'like_but_confused', 'very_clear', 'somewhat_clear'];

Page({
  data: {
    knowLikeOptions: KNOW_LIKE_OPTIONS,
    knowSkillOptions: KNOW_SKILL_OPTIONS,
    knowLike: '',
    knowSkill: '',
    canSave: false,
    isSaving: false
  },

  onLoad() {
    this.loadUserTags();
  },

  loadUserTags() {
    const userInfo = app.globalData.userInfo || {};
    this.setData({
      knowLike: userInfo.know_like || '',
      knowSkill: userInfo.know_skill || ''
    });
    this.updateCanSave();
  },

  updateCanSave() {
    const { knowLike, knowSkill } = this.data;
    const canSave = !!knowLike || !!knowSkill;
    this.setData({ canSave });
  },

  onSelectKnowLike(e) {
    wx.vibrateShort({ type: 'light' });
    const value = e.currentTarget.dataset.value;
    this.setData({ knowLike: value });
    this.updateCanSave();
  },

  onSelectKnowSkill(e) {
    wx.vibrateShort({ type: 'light' });
    const value = e.currentTarget.dataset.value;
    this.setData({ knowSkill: value });
    this.updateCanSave();
  },

  onClickBack() {
    wx.vibrateShort({ type: 'light' });
    wx.navigateBack();
  },

  async onSave() {
    wx.vibrateShort({ type: 'light' });
    if (this.data.isSaving) return;

    const qikeId = auth.getQikeId();
    if (!qikeId) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    const { knowLike, knowSkill } = this.data;

    if (!knowLike && !knowSkill) {
      wx.showToast({ title: '请至少选择一项', icon: 'none' });
      return;
    }

    try {
      this.setData({ isSaving: true });

      const result = await API.updateUserInfo({
        qike_id: qikeId,
        know_like: knowLike,
        know_skill: knowSkill
      });

      const updatedUserInfo = {
        ...app.globalData.userInfo,
        know_like: knowLike,
        know_skill: knowSkill
      };
      app.setUserInfo(updatedUserInfo);

      wx.showToast({ title: '保存成功', icon: 'success' });

      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    } catch (error) {
      wx.showToast({ title: error.message || '保存失败', icon: 'none' });
    } finally {
      this.setData({ isSaving: false });
    }
  }
});

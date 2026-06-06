const app = getApp();
const auth = require('../../utils/auth.js');
const API = require('../../utils/api.js');

const ANIMALS = [
  { icon: '🐧', label: '结伴渡海的企鹅', value: 'penguin' },
  { icon: '✨', label: '不逐喧嚣的萤火虫', value: 'firefly' },
  { icon: '🐦', label: '一丝不苟的喜鹊', value: 'magpie' },
  { icon: '🐐', label: '步步攀登的岩羊', value: 'ibex' },
  { icon: '🦜', label: '热烈鲜活的太阳鸟', value: 'sunbird' },
  { icon: '🦩', label: '一身正气的丹顶鹤', value: 'crane' },
  { icon: '🦊', label: '不可预测的狐狸', value: 'fox' }
];

const CLARITY_LABELS = {
  'clear_and_passionate': '热爱且清晰',
  'like_but_confused': '喜欢但未清晰',
  'not_like_but_responsible': '认真对待',
  'indifferent': '无感',
  'very_clear': '非常清晰',
  'somewhat_clear': '知道大体方向',
  'seeking': '正在寻找',
  'never_considered': '从未思考'
};

Page({
  data: {
    currentTab: 'me',
    showPopup: false,
    currentDate: '',
    nickname: '',
    phone: '',
    city: '',
    flowerName: '钛青春',
    selectedAnimal: '',
    selectedAvatar: '',
    userAvatar: '🧽',
    customAvatarUrl: '',
    avatarOptions: [
      { id: 1, emoji: '🧽', name: '海绵宝宝' },
      { id: 2, emoji: '🐱', name: '慵懒猫咪' },
      { id: 3, emoji: '🐻', name: '温暖小熊' },
      { id: 4, emoji: '🌟', name: '星空旅人' }
    ],
    animalOptions: ANIMALS,
    isSaving: false,
    qikeId: '',
    knowLike: '',
    knowSkill: '',
    knowLikeLabel: '',
    knowSkillLabel: ''
  },

  onLoad() {
    const { getCurrentDate } = require('../../utils/common.js');
    this.setData({
      currentDate: getCurrentDate(),
      qikeId: auth.getQikeId()
    });
    this.loadUserInfo();
  },

  onShow() {
    this.loadUserInfo();
  },

  loadUserInfo() {
    const userInfo = app.globalData.userInfo || {};
    const flowerName = userInfo.flower_name || userInfo.flowerName || '钛青春';
    const userAvatar = userInfo.avatar || userInfo.avatar_emoji || '🧽';
    const customAvatarUrl = userInfo.avatar_url || '';
    const knowLike = userInfo.know_like || '';
    const knowSkill = userInfo.know_skill || '';
    this.setData({
      nickname: userInfo.nickname || '',
      phone: userInfo.phone || '',
      city: userInfo.city || '',
      flowerName: flowerName,
      selectedAnimal: userInfo.animal || '',
      selectedAvatar: userInfo.avatar || userInfo.avatar_emoji || '',
      userAvatar: userAvatar,
      customAvatarUrl: customAvatarUrl,
      knowLike,
      knowSkill,
      knowLikeLabel: CLARITY_LABELS[knowLike] || '',
      knowSkillLabel: CLARITY_LABELS[knowSkill] || ''
    });
  },

  goToTagGuide() {
    wx.vibrateShort({ type: 'light' });
    wx.navigateTo({ url: '/pages/tag_guide/tag_guide' });
  },

  onShareAppMessage() {
    return {};
  },

  switchTab(e) {
    const tab = e.detail?.tab || e.currentTarget.dataset.tab;
    const { switchTab } = require('../../utils/common.js');
    switchTab(tab);
  },

  showPopup() {
    wx.vibrateShort({ type: 'light' });
    this.setData({ showPopup: true });
  },

  hidePopup() {
    this.setData({ showPopup: false });
  },

  onNicknameInput(e) {
    this.setData({ nickname: e.detail.value });
  },

  onPhoneInput(e) {
    this.setData({ phone: e.detail.value });
  },

  onCityInput(e) {
    this.setData({ city: e.detail.value });
  },

  onFlowerNameInput(e) {
    this.setData({ flowerName: e.detail.value });
  },

  onSelectAvatar(e) {
    wx.vibrateShort({ type: 'light' });
    const emoji = e.currentTarget.dataset.emoji;
    this.setData({ selectedAvatar: emoji, userAvatar: emoji, customAvatarUrl: '' });
  },

  onSelectAnimal(e) {
    wx.vibrateShort({ type: 'light' });
    const value = e.currentTarget.dataset.value;
    this.setData({ selectedAnimal: value });
  },

  onUploadAvatar() {
    wx.vibrateShort({ type: 'light' });
    const that = this;
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success(res) {
        const tempFilePath = res.tempFiles[0].tempFilePath;
        wx.getImageInfo({
          src: tempFilePath,
          success(info) {
            const ratio = info.width / info.height;
            let targetWidth = 300;
            let targetHeight = targetWidth / ratio;
            if (targetHeight > 300) {
              targetHeight = 300;
              targetWidth = targetHeight * ratio;
            }
            that.compressAndSetAvatar(tempFilePath, targetWidth, targetHeight);
          },
          fail() {
            that.compressAndSetAvatar(tempFilePath, 300, 300);
          }
        });
      },
      fail(err) {
        if (err.errMsg !== 'chooseMedia:fail cancel') {
          wx.showToast({ title: '选择图片失败', icon: 'none' });
        }
      }
    });
  },

  compressAndSetAvatar(filePath, targetWidth, targetHeight) {
    wx.showLoading({ title: '处理中...' });
    const that = this;
    wx.compressImage({
      src: filePath,
      quality: 80,
      success() {
        that.setData({ customAvatarUrl: filePath });
        wx.hideLoading();
        wx.showToast({ title: '头像已选择', icon: 'success' });
      },
      fail() {
        that.setData({ customAvatarUrl: filePath });
        wx.hideLoading();
        wx.showToast({ title: '头像已选择', icon: 'success' });
      }
    });
  },

  onClickBack() {
    wx.vibrateShort({ type: 'light' });
    wx.navigateBack();
  },

  async onSave() {
    wx.vibrateShort({ type: 'light' });
    if (this.data.isSaving) return;

    const { nickname, phone, city, flowerName, selectedAnimal, selectedAvatar, customAvatarUrl, qikeId } = this.data;

    if (!qikeId) {
      wx.showToast({ title: '用户未登录', icon: 'none' });
      return;
    }

    const finalFlowerName = flowerName.trim() || '钛青春';
    if (finalFlowerName !== '钛青春' && !finalFlowerName.startsWith('钛')) {
      wx.showToast({ title: '花名必须以"钛"开头', icon: 'none' });
      return;
    }

    try {
      this.setData({ isSaving: true });

      const updateData = {
        qike_id: qikeId,
        nickname: nickname,
        city: city,
        phone: phone,
        flower_name: finalFlowerName,
        animal: selectedAnimal
      };

      if (customAvatarUrl) {
        updateData.avatar_url = customAvatarUrl;
        updateData.avatar = '';
      } else {
        updateData.avatar = selectedAvatar;
      }

      const result = await API.updateUserInfo(updateData);

      const updatedUserInfo = {
        ...app.globalData.userInfo,
        nickname,
        city,
        phone,
        flower_name: finalFlowerName,
        animal: selectedAnimal,
        avatar: selectedAvatar,
        avatar_url: customAvatarUrl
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
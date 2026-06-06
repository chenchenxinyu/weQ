const { createTabBarPageOptions, navigateBack } = require('../../utils/common.js');
const auth = require('../../utils/auth.js');
const API = require('../../utils/api.js');

const POINT_METHODS = [
  { icon: '🎉', name: '注册完善信息', desc: '完成注册并完善个人资料', points: 1, type: 'perfect_info' },
  { icon: '🏅', name: '党员认证', desc: '上传党员证明图片', points: 5, type: 'party_certify' },
  { icon: '📖', name: '日记替代缴费', tag: '推荐', desc: '每月提交日记可获得积分', points: 50, type: 'diary' },
  { icon: '🌱', name: '向社群提问', desc: '获得帮助需消耗积分', points: -1, type: 'ask' },
  { icon: '💬', name: '志愿者解答', desc: '帮助他人获得奖励', points: 2, type: 'answer' },
  { icon: '🛡️', name: '举报监督', desc: '举报内容经核实有效后自动发放', points: 1, type: 'report' },
  { icon: '🎁', name: '推荐日记替代缴费', desc: '推荐好友使用日记替代缴费', points: 50, type: 'referee' },
  { icon: '🌟', name: '月活跃奖励', desc: '每月活跃用户额外奖励', points: 120, type: 'monthly_active' },
];

const ICON_MAP = {
  join: '🎉',
  diary: '📖',
  report: '🛡️',
  answer: '💬',
  ask: '❓',
  exchange: '🎁',
  party_certify: '🏅',
  referee: '🤝',
  perfect_info: '⚙️',
  monthly_active: '⭐',
  reward: '🎊',
  monthly: '💰',
  donate: '💝',
};

Page(createTabBarPageOptions({
  data: {
    points: 0,
    levelInfo: {
      icon: '🌱',
      name: '柒客欢迎卡',
      nextName: '青铜柒客',
      need: 7
    },
    isPartyCertified: false,
    partyCertifiedDate: '',
    pointMethods: POINT_METHODS,
    records: [],
    showUploadModal: false,
    certifyImage: ''
  },

  onClickBack() {
    wx.vibrateShort({ type: 'light' });
    navigateBack();
  },

  goToMall() {
    wx.navigateTo({ url: '/pages/mall/mall' });
  },

  goToRules() {
    wx.navigateTo({ url: '/pages/rules/rules' });
  },

  noop() {},

  onLoad() {
    if (!auth.isLoggedIn()) {
      auth.requireLogin(this);
      return;
    }
    this.loadUserData();
  },

  onShow() {
    if (auth.isLoggedIn()) {
      this.loadUserData();
    }
  },

  loadUserData() {
    const qikeId = auth.getQikeId();
    if (!qikeId) return;

    API.getPoints(qikeId).then(res => {
      if (res.code === 0) {
        const points = res.points || 0;
        const levelInfo = this.calculateLevel(points);
        this.setData({ points, levelInfo });
      }
    });

    API.getPartyStatus(qikeId).then(res => {
      if (res.code === 0) {
        this.setData({
          isPartyCertified: res.is_certified,
          partyCertifiedDate: res.certified_at
        });
      }
    });

    this.loadPointRecords();
  },

  calculateLevel(points) {
    let icon = '🌱';
    let name = '柒客欢迎卡';
    let nextName = '青铜柒客';
    let need = 7;

    if (points >= 77) {
      icon = '🥇';
      name = '黄金柒客';
      nextName = '最高等级';
      need = 0;
    } else if (points >= 27) {
      icon = '🥈';
      name = '白银柒客';
      nextName = '黄金柒客';
      need = 77 - points;
    } else if (points >= 7) {
      icon = '⭐';
      name = '青铜柒客';
      nextName = '白银柒客';
      need = 27 - points;
    } else {
      need = 7 - points;
    }

    return { icon, name, nextName, need };
  },

  loadPointRecords() {
    const qikeId = auth.getQikeId();
    if (!qikeId) return;

    API.getPointRecords(qikeId).then(res => {
      if (res.code === 0 && res.records) {
        const records = res.records.map(record => ({
          ...record,
          icon: ICON_MAP[record.change_type] || '📝'
        }));
        this.setData({ records });
      }
    });
  },

  onPartyCertify() {
    if (this.data.isPartyCertified) {
      wx.showToast({ title: '您已完成党员认证', icon: 'none' });
      return;
    }
    this.setData({ showUploadModal: true, certifyImage: '' });
  },

  onCloseUpload() {
    this.setData({ showUploadModal: false, certifyImage: '' });
  },

  onChooseImage() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFilePaths[0];
        this.setData({ certifyImage: tempFilePath });
      }
    });
  },

  onConfirmUpload() {
    if (!this.data.certifyImage) {
      wx.showToast({ title: '请先选择图片', icon: 'none' });
      return;
    }

    const qikeId = auth.getQikeId();
    if (!qikeId) {
      auth.requireLogin(this);
      return;
    }

    wx.showLoading({ title: '认证中...' });

    API.uploadImage(this.data.certifyImage, qikeId)
      .then(data => {
        const imageUrl = data.url || this.data.certifyImage;
        return API.partyMemberCertify(qikeId, imageUrl);
      })
      .then(result => {
        wx.hideLoading();
        if (result.code === 0) {
          wx.showToast({ title: '认证成功，获得5积分', icon: 'success' });
          this.setData({
            showUploadModal: false,
            isPartyCertified: true,
            partyCertifiedDate: new Date().toLocaleDateString('zh-CN').replace(/\//g, '.'),
            points: result.points
          });
          this.loadUserData();
        } else {
          wx.showToast({ title: result.msg || '认证失败', icon: 'none' });
        }
      })
      .catch(err => {
        wx.hideLoading();
        API.partyMemberCertify(qikeId, this.data.certifyImage).then(result => {
          if (result.code === 0) {
            wx.showToast({ title: '认证成功，获得5积分', icon: 'success' });
            this.setData({
              showUploadModal: false,
              isPartyCertified: true,
              partyCertifiedDate: new Date().toLocaleDateString('zh-CN').replace(/\//g, '.'),
              points: result.points
            });
            this.loadUserData();
          } else {
            wx.showToast({ title: result.msg || '认证失败', icon: 'none' });
          }
        });
      });
  }
}));

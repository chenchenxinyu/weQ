Component({
  properties: {
    currentTab: {
      type: String,
      value: 'home'
    },
    showPopup: {
      type: Boolean,
      value: false
    },
    currentDate: {
      type: String,
      value: ''
    },
    userAvatar: {
      type: String,
      value: '🧽'
    },
    userAvatarUrl: {
      type: String,
      value: ''
    },
    flowerName: {
      type: String,
      value: '钛青春'
    }
  },

  data: {
    localUserAvatar: '🧽',
    localUserAvatarUrl: '',
    localFlowerName: '钛青春'
  },

  lifetimes: {
    attached() {
      this.loadUserInfo();
    }
  },

  pageLifetimes: {
    show() {
      this.loadUserInfo();
    }
  },

  methods: {
    loadUserInfo() {
      const app = getApp();
      const userInfo = app.globalData.userInfo || {};
      const userAvatar = userInfo.avatar || userInfo.avatar_emoji || '🧽';
      const userAvatarUrl = userInfo.avatar_url || '';
      const flowerName = userInfo.flower_name || userInfo.flowerName || '钛青春';
      this.setData({
        localUserAvatar: userAvatar,
        localUserAvatarUrl: userAvatarUrl,
        localFlowerName: flowerName
      });
    },

    switchTab(e) {
      const tab = e.currentTarget.dataset.tab;
      this.triggerEvent('switchTab', { tab });
    },
    showPopup() {
      this.loadUserInfo();
      this.triggerEvent('showPopup');
    },
    hidePopup() {
      this.triggerEvent('hidePopup');
    }
  }
});
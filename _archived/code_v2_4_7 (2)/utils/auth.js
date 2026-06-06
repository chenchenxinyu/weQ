const CONFIG = require('./config.js');
const API = require('./api.js');

function normalizeUserInfo(userInfo) {
  if (!userInfo) return null;
  const normalized = { ...userInfo };
  if (normalized.qikeId && !normalized.qike_id) {
    normalized.qike_id = normalized.qikeId;
  }
  if (normalized.avatarEmoji && !normalized.avatar_emoji) {
    normalized.avatar_emoji = normalized.avatarEmoji;
  }
  if (normalized.flowerName && !normalized.flower_name) {
    normalized.flower_name = normalized.flowerName;
  }
  return normalized;
}

const auth = {
  getToken() {
    return wx.getStorageSync(CONFIG.TOKEN_KEY) || '';
  },

  setToken(token) {
    wx.setStorageSync(CONFIG.TOKEN_KEY, token);
  },

  setQikeId(qikeId) {
    wx.setStorageSync('qike_id', qikeId);
  },

  getQikeId() {
    return wx.getStorageSync('qike_id') || '';
  },

  clearToken() {
    wx.removeStorageSync(CONFIG.TOKEN_KEY);
    wx.removeStorageSync('qike_id');
    const app = getApp();
    if (app && app.clearUserInfo) {
      app.clearUserInfo();
    }
  },

  isLoggedIn() {
    return !!this.getQikeId();
  },

  async login(account, password) {
    const result = await API.login(account, password);

    if (result.is_expired) {
      this.clearToken();
      const err = new Error('登录已过期');
      err.isExpired = true;
      err.qikeId = result.qike_id;
      throw err;
    }

    this._handleLoginSuccess(result);
    return result;
  },

  _handleLoginSuccess(result) {
    const qikeId = result.qike_id || result.qikeId;
    if (qikeId) {
      this.setQikeId(qikeId);
    }
    const userInfo = normalizeUserInfo(result.userInfo || result.user || result.data);
    if (userInfo) {
      const app = getApp();
      if (app && app.setUserInfo) {
        app.setUserInfo(userInfo);
      }
    }
  },

  async refreshLoginStatus() {
    const qikeId = this.getQikeId();
    if (!qikeId) {
      return false;
    }
    try {
      const result = await API.refreshLogin(qikeId);
      if (result.code === 0) {
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  },

  async register(registrationData) {
    const result = await API.register(registrationData);
    const qikeId = result.qike_id || result.qikeId;
    if (qikeId) {
      this.setQikeId(qikeId);
      const app = getApp();
      if (app && app.setUserInfo) {
        app.setUserInfo({ qike_id: qikeId, status: result.status || 'approved' });
      }
      if (app && app.setHasQikeId) {
        app.setHasQikeId(true);
      }
    }
    return result;
  },

  async fetchUserInfo() {
    const qikeId = this.getQikeId();
    if (!qikeId) return null;
    try {
      const result = await API.getUserInfo(qikeId);
      if (result.code === 0) {
        return normalizeUserInfo(result.data);
      }
      return null;
    } catch (error) {
      console.log('获取用户信息失败:', error.message);
      return null;
    }
  },

  requireLogin(page) {
    if (this.isLoggedIn()) return true;

    wx.showModal({
      title: '需要登录',
      content: '该功能需要登录后使用，是否前往登录？',
      confirmText: '去登录',
      cancelText: '返回',
      confirmColor: '#45b5a3',
      success: (res) => {
        if (res.confirm) {
          wx.reLaunch({ url: '/pages/seventispace/seventispace' });
        } else if (page) {
          wx.navigateBack({ delta: 1, fail: () => {
            wx.reLaunch({ url: '/pages/home/home' });
          }});
        }
      }
    });
    return false;
  },

  logout() {
    this.clearToken();
    wx.reLaunch({ url: '/pages/seventispace/seventispace' });
  }
};

module.exports = auth;

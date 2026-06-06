const auth = require('../../utils/auth.js');

Page({
  data: {
    account: '',
    password: '',
    showPassword: false,
    isLogging: false
  },

  onShareAppMessage() {
    return {};
  },

  onLoad() {
    if (auth.isLoggedIn()) {
      wx.reLaunch({ url: '/pages/home/home' });
    }
  },

  onClick() {
    wx.navigateBack();
  },

  onAccountInput(e) {
    this.setData({ account: e.detail.value });
  },

  onPasswordInput(e) {
    this.setData({ password: e.detail.value });
  },

  togglePassword() {
    this.setData({ showPassword: !this.data.showPassword });
  },

  async onLogin() {
    if (this.data.isLogging) return;

    const { account, password } = this.data;
    if (!account || !password) {
      wx.showToast({ title: '请输入手机号/邮箱和密码', icon: 'none' });
      return;
    }

    try {
      this.setData({ isLogging: true });
      await auth.login(account, password);
      wx.showToast({ title: '登录成功', icon: 'success' });
      setTimeout(() => {
        wx.reLaunch({ url: '/pages/home/home' });
      }, 1000);
    } catch (error) {
      if (error.isExpired) {
        wx.showModal({
          title: '登录已过期',
          content: '您已超过10天未登录，请重新注册成为柒客',
          confirmText: '去注册',
          cancelText: '返回',
          success: (res) => {
            if (res.confirm) {
              auth.clearToken();
              wx.navigateTo({ url: '/pages/q1/q1' });
            }
          }
        });
      } else {
        const errorMsg = error.message || '登录失败';
        if (errorMsg.includes('账号或密码错误')) {
          wx.showToast({ title: '账号或密码错误', icon: 'none' });
        } else {
          wx.showToast({ title: errorMsg, icon: 'none' });
        }
      }
    } finally {
      this.setData({ isLogging: false });
    }
  },

  onApply() {
    const app = getApp();
    if (app && app.getRegistrationStore) {
      app.getRegistrationStore().clear();
    }
    wx.navigateTo({ url: '/pages/q1/q1' });
  }
});

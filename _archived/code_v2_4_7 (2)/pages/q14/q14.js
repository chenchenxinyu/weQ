const registrationStore = require('../../utils/registration.js');
const auth = require('../../utils/auth.js');

Page({
  data: {
    password: '',
    confirmPassword: '',
    email: '',
    showPassword: false,
    showConfirmPassword: false,
    passwordStrength: 0,
    canSubmit: false,
    isSubmitting: false,
    showSuccessModal: false,
    qikeId: ''
  },

  onShareAppMessage() {
    return {};
  },

  onLoad() {
    const savedPassword = registrationStore.get('password');
    const savedEmail = registrationStore.get('email');
    this.setData({
      password: savedPassword || '',
      email: savedEmail || '',
      canSubmit: this.validateForm()
    });
    if (savedPassword) {
      this.calculatePasswordStrength(savedPassword);
    }
  },

  onUnload() {
    this.setData({ isSubmitting: false });
  },

  onClick() {
    wx.navigateBack();
  },

  onPasswordInput(e) {
    const password = e.detail.value;
    this.calculatePasswordStrength(password);
    this.setData({
      password,
      canSubmit: this.validateForm()
    });
  },

  onConfirmPasswordInput(e) {
    const confirmPassword = e.detail.value;
    this.setData({
      confirmPassword,
      canSubmit: this.validateForm()
    });
  },

  onEmailInput(e) {
    const email = e.detail.value;
    this.setData({
      email,
      canSubmit: this.validateForm()
    });
  },

  onEmailBlur(e) {
    const email = e.detail.value;
    if (email && !this.validateEmail(email)) {
      wx.showToast({ title: '请输入有效的邮箱地址', icon: 'none' });
    }
  },

  togglePassword() {
    this.setData({ showPassword: !this.data.showPassword });
  },

  toggleConfirmPassword() {
    this.setData({ showConfirmPassword: !this.data.showConfirmPassword });
  },

  calculatePasswordStrength(password) {
    let strength = 0;
    if (password.length >= 6) strength++;
    if (password.length >= 10) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;
    this.setData({ passwordStrength: Math.min(strength, 3) });
  },

  validateEmail(email) {
    const reg = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return reg.test(email.trim());
  },

  validateForm() {
    const { password, confirmPassword, email } = this.data;
    const emailValid = this.validateEmail(email);
    const passwordValid = password.length >= 6;
    const confirmValid = password === confirmPassword;
    return emailValid && passwordValid && confirmValid;
  },

  onCloseModal() {
    this.setData({ showSuccessModal: false });
    wx.reLaunch({ url: '/pages/home/home' });
  },

  async onClick_1() {
    if (this.data.isSubmitting) return;

    const { password, confirmPassword, email } = this.data;

    if (!this.validateEmail(email)) {
      wx.showToast({ title: '请输入有效的邮箱地址', icon: 'none' });
      return;
    }

    if (password.length < 6) {
      wx.showToast({ title: '密码至少6位', icon: 'none' });
      return;
    }

    if (password !== confirmPassword) {
      wx.showToast({ title: '两次密码输入不一致', icon: 'none' });
      return;
    }

    registrationStore.update('password', password);
    registrationStore.update('email', email.trim());

    try {
      this.setData({ isSubmitting: true });
      const submitData = registrationStore.getSubmitData();
      const result = await auth.register(submitData);

      let qikeId = '';
      const rawQikeId = result.qike_id || result.qikeId;
      if (rawQikeId) {
        qikeId = rawQikeId.toString();
      } else if (result.user && (result.user.qike_id || result.user.qikeId)) {
        qikeId = (result.user.qike_id || result.user.qikeId).toString();
      } else if (result.data && (result.data.qike_id || result.data.qikeId)) {
        qikeId = (result.data.qike_id || result.data.qikeId).toString();
      } else if (result.id) {
        qikeId = result.id.toString();
      }

      registrationStore.clear();
      this.setData({
        showSuccessModal: true,
        qikeId: qikeId,
        isSubmitting: false
      });

      setTimeout(() => {
        if (this.data.showSuccessModal) {
          this.onCloseModal();
        }
      }, 3000);
    } catch (error) {
      let errorMsg = error.message || '提交失败，请重试';
      if (errorMsg.includes('Duplicate') || errorMsg.includes('duplicate') || errorMsg.includes('已注册')) {
        errorMsg = '该邮箱已注册，请使用其他邮箱';
      }
      wx.showToast({ title: errorMsg, icon: 'none', duration: 3000 });
      this.setData({ isSubmitting: false });
    }
  }
});
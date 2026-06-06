const app = getApp();
const { navigateTo, switchTab } = require('../../utils/common.js');
const auth = require('../../utils/auth.js');
const API = require('../../utils/api.js');

Page({
  data: {
    currentTab: 'me',
    showPopup: false,
    currentDate: '',
    currentMonth: '',
    userAvatar: '🧽',
    flowerName: '钛青春',

    memberExpireDate: '2026年4月30日',
    isActive: true,

    currentMonthPaid: false,
    isYearPaid: false,
    currentMonthDiary: false,
    canUseDiary: true,

    paymentRecords: [],

    showPaymentPopup: false,
    paymentPopupTitle: '',
    paymentPopupDesc: '',
    selectedPrice: '',
    paymentType: '',
    qrCodeImage: '',

    showThankPopup: false,

    showDiaryPopup: false,
    diaryContent: '',

    showDonationPopup: false,
    donationOptions: ['6', '18', '66'],
    selectedDonation: '',
    customDonationAmount: '',

    showConfirmPopup: false,
    pendingOrderId: '',
    pendingPaymentType: '',

    qrCodeViewStartTime: 0
  },

  onLoad() {
    const { getCurrentDate } = require('../../utils/common.js');
    const now = new Date();
    const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    const currentMonth = `${now.getFullYear()}年${monthNames[now.getMonth()]}`;
    this.setData({
      currentDate: getCurrentDate(),
      currentMonth: currentMonth
    });
    this.loadUserInfo();
  },

  onShow() {
    this.loadUserInfo();
    if (this.data.pendingOrderId) {
      this.autoConfirmPayment();
    } else {
      this.loadPaymentStatus();
    }
  },

  loadUserInfo() {
    const userInfo = app.globalData.userInfo || {};
    const userAvatar = userInfo.avatar || userInfo.avatar_emoji || '🧽';
    const flowerName = userInfo.flower_name || userInfo.flowerName || '钛青春';
    this.setData({
      userAvatar: userAvatar,
      flowerName: flowerName
    });
  },

  async autoConfirmPayment() {
    if (!this.data.pendingOrderId) return;

    try {
      const result = await API.confirmPayment(this.data.pendingOrderId);
      if (result.code === 0) {
        wx.showToast({ title: '支付成功', icon: 'success' });
        this.setData({
          pendingOrderId: '',
          pendingPaymentType: ''
        });
        this.loadPaymentStatus();
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      } else {
        wx.showToast({ title: result.msg || '确认失败', icon: 'none' });
      }
    } catch (error) {
      wx.showToast({ title: '确认失败', icon: 'none' });
    }
  },

  async loadPaymentStatus() {
    const qikeId = auth.getQikeId();
    if (!qikeId) return;

    try {
      const result = await API.getPaymentStatus(qikeId);
      if (result.code === 0 && result.data) {
        this.setData({
          memberExpireDate: result.data.expire_date || '2026年4月30日',
          isActive: result.data.is_active || false,
          currentMonthPaid: result.data.current_month_paid || false,
          isYearPaid: result.data.year_paid || false,
          currentMonthDiary: result.data.current_month_diary || false,
          canUseDiary: result.data.can_use_diary || false,
          paymentRecords: result.data.records || []
        });
      }
    } catch (error) {
      wx.showToast({ title: '获取付费状态失败', icon: 'none' });
    }
  },

  onClickBack() {
    wx.vibrateShort({ type: 'light' });
    wx.navigateBack();
  },

  switchTab(e) {
    const tab = e.detail?.tab || e.currentTarget.dataset.tab;
    switchTab(tab);
  },

  showPopup() {
    wx.vibrateShort({ type: 'light' });
    this.setData({ showPopup: true });
  },

  hidePopup() {
    this.setData({ showPopup: false });
  },

  stopBubble() {},

  onSelectMonthly() {
    wx.vibrateShort({ type: 'light' });
    if (this.data.currentMonthPaid) return;
    this.setData({
      showPaymentPopup: true,
      paymentPopupTitle: '月费缴纳',
      paymentPopupDesc: '灵活按月缴纳，随时续费',
      selectedPrice: '1',
      paymentType: 'monthly',
      qrCodeImage: '/image/payment-qr-1yuan.png',
      qrCodeViewStartTime: Date.now()
    });
  },

  onSelectYearly() {
    wx.vibrateShort({ type: 'light' });
    if (this.data.isYearPaid) return;
    this.setData({
      showPaymentPopup: true,
      paymentPopupTitle: '年费缴纳',
      paymentPopupDesc: '一次缴足全年，相当于月均5毛8',
      selectedPrice: '7',
      paymentType: 'yearly',
      qrCodeImage: '/image/payment-qr-7yuan.png',
      qrCodeViewStartTime: Date.now()
    });
  },

  onDonation() {
    wx.vibrateShort({ type: 'light' });
    this.setData({
      showPaymentPopup: true,
      paymentPopupTitle: '社群捐赠',
      paymentPopupDesc: '如果你喜欢七钛空间，可以通过这里表达支持',
      selectedPrice: '',
      paymentType: 'donation',
      qrCodeImage: '/image/payment-qr.png',
      qrCodeViewStartTime: Date.now()
    });
  },

  onPreviewQRCode() {
    wx.vibrateShort({ type: 'light' });
    wx.previewImage({
      urls: [this.data.qrCodeImage],
      current: this.data.qrCodeImage
    });
  },

  onCompletePayment() {
    wx.vibrateShort({ type: 'light' });
    const qikeId = auth.getQikeId();
    if (!qikeId) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    const viewDuration = Date.now() - this.data.qrCodeViewStartTime;
    const amount = this.data.selectedPrice || '0';
    const remark = this.data.paymentType === 'monthly' ? '月费' : this.data.paymentType === 'yearly' ? '年费' : '社群捐赠';

    API.confirmPaymentManual(qikeId, this.data.paymentType, amount, remark, viewDuration).catch(() => {});

    this.onClosePopup();
    this.setData({ showThankPopup: true });
  },

  onCloseThankPopup() {
    this.setData({ showThankPopup: false });
    this.loadPaymentStatus();
  },

  onClosePopup() {
    this.setData({
      showPaymentPopup: false,
      paymentPopupTitle: '',
      paymentPopupDesc: '',
      selectedPrice: '',
      paymentType: ''
    });
  },

  async onConfirmPayment() {
    const qikeId = auth.getQikeId();
    if (!qikeId) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    const paymentType = this.data.paymentType;
    const amount = this.data.selectedPrice;
    const remark = paymentType === 'monthly' ? '月费' : '年费';

    try {
      const result = await API.createPaymentOrder(qikeId, paymentType, amount);
      if (result.code === 0) {
        this.onClosePopup();
        this.setData({
          pendingOrderId: result.data.order_id,
          pendingPaymentType: paymentType
        });
        wx.navigateToMiniProgram({
          appId: 'wx570bc396ad5e83cb',
          path: '0a8PcdDA2CXXLev',
          extraData: {
            money: amount,
            remark: remark
          },
          success: (res) => {
          },
          fail: (err) => {
            wx.showToast({ title: '打开失败，请检查是否安装微信', icon: 'none' });
          }
        });
      } else {
        wx.showToast({ title: result.msg || '下单失败', icon: 'none' });
      }
    } catch (error) {
      wx.showToast({ title: '支付失败', icon: 'none' });
    }
  },

  onCloseConfirmPopup() {
    this.setData({
      showConfirmPopup: false,
      pendingOrderId: '',
      pendingPaymentType: ''
    });
  },

  async onConfirmPaid() {
    wx.vibrateShort({ type: 'light' });
    if (!this.data.pendingOrderId) return;

    try {
      const result = await API.confirmPayment(this.data.pendingOrderId);
      if (result.code === 0) {
        wx.showToast({ title: '支付确认成功', icon: 'success' });
        this.onCloseConfirmPopup();
        this.loadPaymentStatus();
      } else {
        wx.showToast({ title: result.msg || '确认失败', icon: 'none' });
      }
    } catch (error) {
      wx.showToast({ title: '确认失败', icon: 'none' });
    }
  },

  confirmPaymentSuccess(orderId) {
    API.confirmPayment(orderId).catch(() => {});
  },

  onSelectDiary() {
    wx.vibrateShort({ type: 'light' });
    if (this.data.currentMonthDiary) return;
    if (!this.data.canUseDiary) {
      wx.showToast({ title: '日记替代仅限当月', icon: 'none' });
      return;
    }
    this.setData({
      showDiaryPopup: true,
      diaryContent: ''
    });
  },

  onCloseDiaryPopup() {
    this.setData({
      showDiaryPopup: false,
      diaryContent: ''
    });
  },

  onDiaryInput(e) {
    this.setData({
      diaryContent: e.detail.value
    });
  },

  async onSubmitDiary() {
    wx.vibrateShort({ type: 'light' });
    if (!this.data.diaryContent.trim()) {
      wx.showToast({ title: '请输入日记内容', icon: 'none' });
      return;
    }

    const qikeId = auth.getQikeId();
    if (!qikeId) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    try {
      const result = await API.submitDiary(qikeId, this.data.diaryContent);
      if (result.code === 0) {
        wx.showToast({ title: '提交成功', icon: 'success' });
        this.onCloseDiaryPopup();
        this.loadPaymentStatus();
      } else {
        wx.showToast({ title: result.msg || '提交失败', icon: 'none' });
      }
    } catch (error) {
      console.error('日记提交错误:', error);
      wx.showToast({ title: '提交失败，请稍后重试', icon: 'none' });
    }
  },

  confirmDonationSuccess(orderId) {
    API.confirmDonation(orderId).catch(() => {});
  }
});
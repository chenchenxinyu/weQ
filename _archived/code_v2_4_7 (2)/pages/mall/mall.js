const auth = require('../../utils/auth.js');
const API = require('../../utils/api.js');

Page({
  data: {
    points: 0,
    products: [
      { id: 1, icon: '🎁', name: '柒客定制徽章', desc: '限量金属徽章一枚', points: 20 },
      { id: 2, icon: '📔', name: '精美笔记本', desc: '柒客专属定制笔记本', points: 50 },
      { id: 3, icon: '🎽', name: '文化T恤', desc: '柒客主题文化衫', points: 100 },
      { id: 4, icon: '☕', name: '咖啡券一张', desc: '指定咖啡店咖啡一杯', points: 30 },
      { id: 5, icon: '🎫', name: '活动优先参与权', desc: '线下活动VIP名额', points: 80 },
    ],
    orders: []
  },

  onLoad() {
    if (!auth.isLoggedIn()) {
      auth.requireLogin(this);
      return;
    }
    this.loadUserData();
    this.loadExchangeOrders();
  },

  onBack() {
    wx.navigateBack();
  },

  loadUserData() {
    const qikeId = auth.getQikeId();
    if (!qikeId) return;

    API.getPoints(qikeId).then(res => {
      if (res.code === 0) {
        this.setData({ points: res.points || 0 });
      }
    });
  },

  loadExchangeOrders() {
    const qikeId = auth.getQikeId();
    if (!qikeId) return;

    API.getExchangeOrders(qikeId).then(res => {
      if (res.code === 0 && res.orders) {
        const orders = res.orders.map(o => ({
          ...o,
          statusText: o.status === 'pending' ? '待发货' : (o.status === 'shipped' ? '已发货' : '已完成')
        }));
        this.setData({ orders });
      }
    });
  },

  onExchange(e) {
    const { id, name, points } = e.currentTarget.dataset;

    if (this.data.points < points) {
      wx.showToast({ title: '积分不足', icon: 'none' });
      return;
    }

    wx.showModal({
      title: '确认兑换',
      content: `确定兑换「${name}」吗？将消耗 ${points} 积分`,
      success: (res) => {
        if (res.confirm) {
          this.doExchange(id);
        }
      }
    });
  },

  doExchange(productId) {
    const qikeId = auth.getQikeId();
    if (!qikeId) {
      auth.requireLogin(this);
      return;
    }

    wx.showLoading({ title: '兑换中...' });

    API.exchangeProduct(qikeId, productId).then(res => {
      wx.hideLoading();
      if (res.code === 0) {
        wx.showToast({ title: '兑换成功！', icon: 'success' });
        this.loadUserData();
        this.loadExchangeOrders();
      } else {
        wx.showToast({ title: res.msg || '兑换失败', icon: 'none' });
      }
    }).catch(err => {
      wx.hideLoading();
      wx.showToast({ title: '网络异常，请重试', icon: 'none' });
    });
  }
});

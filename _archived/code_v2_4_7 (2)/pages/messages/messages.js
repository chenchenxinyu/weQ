const auth = require('../../utils/auth.js');
const API = require('../../utils/api.js');

Page({
  data: {
    messages: [],
    unreadCount: 0,
    loading: false,
    hasMore: true
  },

  onLoad() {
    if (!auth.isLoggedIn()) {
      wx.reLaunch({ url: '/pages/seventispace/seventispace' });
      return;
    }
    this.loadMessages();
  },

  onBack() {
    wx.navigateBack();
  },

  loadMessages() {
    const qikeId = auth.getQikeId();
    if (!qikeId) return;

    this.setData({ loading: true });

    API.getMessages(qikeId).then(res => {
      this.setData({ loading: false, hasMore: false });
      if (res.code === 0 && res.messages) {
        this.setData({ messages: res.messages });
      }
    }).catch(() => {
      this.setData({ loading: false, hasMore: false });
    });

    API.getUnreadCount(qikeId).then(res => {
      if (res.code === 0) {
        this.setData({ unreadCount: res.unread_count });
      }
    });
  },

  onReadMessage(e) {
    const { id } = e.currentTarget.dataset;
    const qikeId = auth.getQikeId();
    if (!qikeId) return;

    API.markRead(qikeId, id).then(() => {
      const messages = this.data.messages.map(m =>
        m.message_id === id ? { ...m, is_read: true } : m
      );
      this.setData({ messages });
    });
  },

  markAllRead() {
    const qikeId = auth.getQikeId();
    if (!qikeId) return;

    API.markRead(qikeId, '').then(() => {
      const messages = this.data.messages.map(m => ({ ...m, is_read: true }));
      this.setData({ messages, unreadCount: 0 });
      wx.showToast({ title: '已全部标记为已读', icon: 'success' });
    });
  },

  loadMore() {
  }
});

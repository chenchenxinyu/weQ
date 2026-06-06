const request = require('./request.js');

const API = {
  login(account, password) {
    return request.post('/login', { account, password }, { showLoading: false });
  },

  register(data) {
    return request.post('/register', data, { showLoading: false });
  },

  refreshLogin(qikeId) {
    return request.post('/refresh_login', { qike_id: qikeId }, { showLoading: false });
  },

  updateUserInfo(data) {
    return request.post('/update_user_info', data);
  },

  getUserInfo(qikeId) {
    return request.get(`/user_info?qike_id=${qikeId}`, null, { showLoading: false });
  },

  getPaymentStatus(qikeId) {
    return request.get(`/payment_status?qike_id=${qikeId}`, null, { showLoading: false });
  },

  createPaymentOrder(qikeId, paymentType, amount) {
    return request.post('/create_payment_order', {
      qike_id: qikeId,
      payment_type: paymentType,
      amount: amount
    });
  },

  confirmPayment(orderId) {
    return request.post('/confirm_payment', { order_id: orderId }, { showLoading: false });
  },

  confirmPaymentManual(qikeId, paymentType, amount, remark, viewDuration) {
    return request.post('/confirm_payment_manual', {
      qike_id: qikeId,
      payment_type: paymentType,
      amount: amount,
      remark: remark,
      view_duration: viewDuration
    }, { showLoading: false });
  },

  submitDiary(qikeId, content) {
    return request.post('/submit_diary', {
      qike_id: qikeId,
      content: content
    });
  },

  createDonationOrder(qikeId, amount) {
    return request.post('/create_donation_order', {
      qike_id: qikeId,
      amount: amount
    });
  },

  confirmDonation(orderId) {
    return request.post('/confirm_donation', { order_id: orderId }, { showLoading: false });
  },

  sendHarborMessage(qikeId, category, content) {
    return request.post('/send_harbor_message', {
      qike_id: qikeId,
      category: category,
      content: content
    });
  },

  sendReplyMessage(adminToken, qikeId, content, originalMessageId) {
    return request.post('/send_reply_message', {
      admin_token: adminToken,
      qike_id: qikeId,
      content: content,
      original_message_id: originalMessageId || ''
    });
  },

  getMessages(qikeId) {
    return request.post('/get_messages', { qike_id: qikeId }, { showLoading: false });
  },

  getUnreadCount(qikeId) {
    return request.post('/get_unread_count', { qike_id: qikeId }, { showLoading: false });
  },

  markRead(qikeId, messageId) {
    return request.post('/mark_read', {
      qike_id: qikeId,
      message_id: messageId || ''
    }, { showLoading: false });
  },

  submitVolunteerApplication(qikeId, category, content) {
    return request.post('/submit_volunteer_application', {
      qike_id: qikeId,
      category: category,
      content: content
    });
  },

  submitCoCreateFeedback(qikeId, category, content) {
    return request.post('/submit_co_create_feedback', {
      qike_id: qikeId,
      category: category,
      content: content
    });
  },

  submitReport(qikeId, category, content) {
    return request.post('/submit_report', {
      qike_id: qikeId,
      category: category,
      content: content
    });
  },

  getPoints(qikeId) {
    return request.post('/get_points', { qike_id: qikeId, change_type: '', points: 0 }, { showLoading: false });
  },

  changePoints(qikeId, changeType, points, description) {
    return request.post('/change_points', {
      qike_id: qikeId,
      change_type: changeType,
      points: points,
      description: description || ''
    });
  },

  getPointRecords(qikeId) {
    return request.post('/get_point_records', { qike_id: qikeId, change_type: '' }, { showLoading: false });
  },

  partyMemberCertify(qikeId, imageUrl) {
    return request.post('/party_member_certify', {
      qike_id: qikeId,
      image_url: imageUrl
    });
  },

  getPartyStatus(qikeId) {
    return request.post('/get_party_status', { qike_id: qikeId, change_type: '' }, { showLoading: false });
  },

  getExchangeProducts() {
    return request.get('/get_exchange_products', null, { showLoading: false });
  },

  exchangeProduct(qikeId, productId) {
    return request.post('/exchange_product', {
      qike_id: qikeId,
      product_id: productId
    });
  },

  getExchangeOrders(qikeId) {
    return request.post('/get_exchange_orders', { qike_id: qikeId, change_type: '' }, { showLoading: false });
  },

  uploadImage(filePath, qikeId) {
    return request.upload(filePath, '/upload_image', { qike_id: qikeId || 'unknown' });
  }
};

module.exports = API;

const STORAGE_KEY = 'qike_registration_data';

const REGISTRATION_FIELDS = {
  nickname: '',
  email: '',
  study_status: '',
  city: '',
  enroll_year: '',
  animal: '',
  cannot_accept: '',
  know_like: '',
  know_skill: '',
  inner_feel: '',
  competition_view: '',
  different_mood: '',
  political: '',
  proud_quality: '',
  password: ''
};

const registrationStore = {
  init() {
    const data = wx.getStorageSync(STORAGE_KEY);
    if (!data) {
      this.save(REGISTRATION_FIELDS);
    }
    return this.getAll();
  },

  getAll() {
    return wx.getStorageSync(STORAGE_KEY) || { ...REGISTRATION_FIELDS };
  },

  save(data) {
    wx.setStorageSync(STORAGE_KEY, { ...REGISTRATION_FIELDS, ...data });
  },

  update(field, value) {
    const data = this.getAll();
    data[field] = value;
    this.save(data);
    return data;
  },

  get(field) {
    const data = this.getAll();
    return data[field];
  },

  clear() {
    wx.removeStorageSync(STORAGE_KEY);
  },

  validate() {
    const data = this.getAll();
    const required = ['nickname', 'study_status', 'city', 'enroll_year', 'animal', 'cannot_accept', 'know_like', 'know_skill', 'inner_feel', 'competition_view', 'different_mood', 'political', 'email'];
    const missing = [];
    required.forEach(field => {
      if (!data[field] || (typeof data[field] === 'string' && data[field].trim() === '')) {
        missing.push(field);
      }
    });
    if (missing.length > 0) {
      return { valid: false, missing };
    }
    return { valid: true, data };
  },

  getSubmitData() {
    const result = this.validate();
    if (!result.valid) {
      throw new Error(`缺少必填字段: ${result.missing.join(', ')}`);
    }
    return result.data;
  }
};

module.exports = registrationStore;
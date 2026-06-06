const CONFIG = require('./config.js');

const ERROR_MESSAGES = {
  400: '请求参数错误',
  401: '登录已过期，请重新登录',
  403: '没有权限访问',
  404: '请求的资源不存在',
  429: '操作太频繁，请稍后再试',
  500: '服务器内部错误',
  502: '网关错误',
  503: '服务不可用，请稍后再试'
};

let requestCount = 0;

function getErrorMessage(statusCode, defaultMessage) {
  return ERROR_MESSAGES[statusCode] || defaultMessage || '网络异常，请检查网络连接';
}

function getToken() {
  return wx.getStorageSync(CONFIG.TOKEN_KEY) || '';
}

function clearAuth() {
  wx.removeStorageSync(CONFIG.TOKEN_KEY);
  wx.removeStorageSync(CONFIG.USER_KEY);
  const app = getApp();
  if (app && app.clearUserInfo) {
    app.clearUserInfo();
  }
}

function showGlobalLoading(title) {
  if (requestCount === 0) {
    wx.showLoading({ title, mask: true });
  }
  requestCount++;
}

function hideGlobalLoading() {
  requestCount = Math.max(0, requestCount - 1);
  if (requestCount === 0) {
    wx.hideLoading();
  }
}

class Request {
  request(options) {
    const { url, method = 'GET', data = {}, header = {}, showLoading = true, loadingText = '加载中...' } = options;

    if (showLoading) {
      showGlobalLoading(loadingText);
    }

    const token = getToken();
    const defaultHeader = { 'Content-Type': 'application/json' };
    if (token) {
      defaultHeader['Authorization'] = `Bearer ${token}`;
    }
    const finalHeader = { ...defaultHeader, ...header };

    return new Promise((resolve, reject) => {
      wx.request({
        url: `${CONFIG.BASE_URL}${url}`,
        method,
        data,
        header: finalHeader,
        timeout: CONFIG.TIMEOUT,
        success(res) {
          if (showLoading) {
            hideGlobalLoading();
          }
          const { statusCode, data: responseData } = res;
          if (statusCode >= 200 && statusCode < 300) {
            if (responseData.code === 0 || responseData.success || responseData.code === 200) {
              resolve(responseData.data !== undefined ? responseData.data : responseData);
            } else {
              const errorMsg = responseData.message || responseData.msg || '请求失败';
              wx.showToast({ title: errorMsg, icon: 'none', duration: 2000 });
              reject(new Error(errorMsg));
            }
          } else if (statusCode === 401) {
            clearAuth();
            wx.showToast({ title: ERROR_MESSAGES[401], icon: 'none', duration: 2000 });
            setTimeout(() => {
              wx.reLaunch({ url: '/pages/seventispace/seventispace' });
            }, 1500);
            reject(new Error(ERROR_MESSAGES[401]));
          } else {
            const errorMsg = getErrorMessage(statusCode);
            wx.showToast({ title: errorMsg, icon: 'none', duration: 2000 });
            reject(new Error(errorMsg));
          }
        },
        fail(err) {
          if (showLoading) {
            hideGlobalLoading();
          }
          console.log('网络请求失败:', err);
          reject(err);
        }
      });
    });
  }

  get(url, data, options = {}) {
    return this.request({ url, method: 'GET', data, ...options });
  }

  post(url, data, options = {}) {
    return this.request({ url, method: 'POST', data, ...options });
  }

  put(url, data, options = {}) {
    return this.request({ url, method: 'PUT', data, ...options });
  }

  delete(url, data, options = {}) {
    return this.request({ url, method: 'DELETE', data, ...options });
  }

  upload(filePath, url, formData = {}, options = {}) {
    const token = getToken();
    const header = {};
    if (token) {
      header['Authorization'] = `Bearer ${token}`;
    }

    showGlobalLoading('上传中...');

    return new Promise((resolve, reject) => {
      wx.uploadFile({
        url: `${CONFIG.BASE_URL}${url}`,
        filePath,
        name: 'file',
        formData,
        header,
        success(res) {
          hideGlobalLoading();
          try {
            const data = JSON.parse(res.data);
            if (data.code === 0 || data.success || data.code === 200) {
              resolve(data.data !== undefined ? data.data : data);
            } else {
              const errorMsg = data.message || data.msg || '上传失败';
              wx.showToast({ title: errorMsg, icon: 'none', duration: 2000 });
              reject(new Error(errorMsg));
            }
          } catch (e) {
            wx.showToast({ title: '服务器响应解析失败', icon: 'none', duration: 2000 });
            reject(new Error('服务器响应解析失败'));
          }
        },
        fail(err) {
          hideGlobalLoading();
          wx.showToast({ title: '上传失败，请重试', icon: 'none', duration: 2000 });
          reject(err);
        }
      });
    });
  }
}

function getBaseUrl() {
  return CONFIG.BASE_URL;
}

module.exports = new Request();
module.exports.getBaseUrl = getBaseUrl;
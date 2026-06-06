const { createTabBarPageOptions } = require('../../utils/common.js');

Page(createTabBarPageOptions({
  data: {
    knowledgeLink: 'https://mqihemh042c.feishu.cn/wiki/space/7613617219469052873?ccm_open_type=lark_wiki_spaceLink&open_tab_from=wiki_home',
    knowledgePassword: '7tispace'
  },

  onClickBack() {
    wx.vibrateShort({ type: 'light' });
    wx.navigateBack();
  },

  onCopyLink() {
    wx.vibrateShort({ type: 'light' });
    wx.setClipboardData({
      data: this.data.knowledgeLink,
      success: () => {
        wx.showModal({
          title: '链接已复制',
          content: '请打开手机浏览器或飞书APP，粘贴链接后打开查看',
          confirmText: '知道了',
          showCancel: false
        });
      }
    });
  },

  onCopyPassword() {
    wx.vibrateShort({ type: 'light' });
    wx.setClipboardData({
      data: this.data.knowledgePassword,
      success: () => {
        wx.showToast({ title: '密码已复制', icon: 'success' });
      }
    });
  },

  onGoToKnowledge() {
    wx.vibrateShort({ type: 'light' });
    
    wx.setClipboardData({
      data: this.data.knowledgeLink,
      success: () => {
        wx.showModal({
          title: '链接已复制',
          content: '请打开手机浏览器或飞书APP，在地址栏粘贴链接即可进入知识库',
          confirmText: '知道了',
          showCancel: false
        });
      }
    });
  }
}));
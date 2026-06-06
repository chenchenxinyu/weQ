const ANIMAL_LABELS = {
  penguin: '结伴渡海的企鹅',
  firefly: '不逐喧嚣的萤火虫',
  magpie: '一丝不苟的喜鹊',
  ibex: '步步攀登的岩羊',
  sunbird: '热烈鲜活的太阳鸟',
  crane: '一身正气的丹顶鹤',
  fox: '不可预测的狐狸'
};

const CATEGORY_MAP = {
  emotion: {
    name: '情绪疏导',
    icon: '🌊',
    color: '#5b9bd5',
    colorEnd: '#45b5a3',
    bgLight: '#f0f6ff',
    border: '#5b9bd559'
  },
  info: {
    name: '信息困境',
    icon: '💡',
    color: '#e6a23c',
    colorEnd: '#f5c56d',
    bgLight: '#fef9ed',
    border: '#e6a23c59'
  },
  confusion: {
    name: '困惑与思考',
    icon: '🔍',
    color: '#8b7bc4',
    colorEnd: '#a89be0',
    bgLight: '#f5f3fc',
    border: '#8b7bc459'
  },
  sideline: {
    name: '副业探索',
    icon: '🌱',
    color: '#45b5a3',
    colorEnd: '#6ecba5',
    bgLight: '#edfaf6',
    border: '#45b5a359'
  },
  planning: {
    name: '规划与方向',
    icon: '🧭',
    color: '#e05d4a',
    colorEnd: '#f7a072',
    bgLight: '#fff5f2',
    border: '#e05d4a59'
  }
};

const COMMUNITY_VALUES = [
  '真诚善良，踏实利他，合作远远多于竞争',
  '开放包容，互相尊重，接纳不同的声音',
  '持续成长，终身学习，共同进步',
  '积极向上，传递正能量，影响身边人'
];

const TAB_MAP = {
  home: '/pages/home/home',
  me: '/pages/me/me'
};

module.exports = {
  ANIMAL_LABELS,
  CATEGORY_MAP,
  COMMUNITY_VALUES,
  TAB_MAP
};
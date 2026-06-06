const throttleMap = new Map();

function throttle(key, fn, delay = 300) {
  if (throttleMap.has(key)) {
    return false;
  }
  throttleMap.set(key, true);
  setTimeout(() => {
    throttleMap.delete(key);
  }, delay);
  fn();
  return true;
}

function clearThrottle(key) {
  if (key) {
    throttleMap.delete(key);
  } else {
    throttleMap.clear();
  }
}

module.exports = {
  throttle,
  clearThrottle
};
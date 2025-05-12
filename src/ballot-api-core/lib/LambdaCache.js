class LambdaCache {
  constructor() {
    this.cache = {};
  }

  set({ key, value, expires = 5 }) {
    const expiresAt = +new Date() + (expires * 1000);
    this.cache[key] = { value, expiresAt };
  }
  
  get(key) {
    if (key in this.cache) {
      const now = +new Date();
      if (this.cache[key].expiresAt > now) {
        return this.cache[key].value;
      } else {
        delete this.cache[key];
      }    
    }

    return null;
  } 
}

module.exports = LambdaCache;
const Office = {
  onReady: function(cb) {
    return cb({ host: null, platform: null, addin: null });
  },
  context: {
    document: {
      settings: {}
    }
  }
};

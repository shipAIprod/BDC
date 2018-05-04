var ChartCreator = (function() {
  chartTypes = {};

  // Enforce contract
  function register(type, obj) {
    if(obj.prototype.create &&
       obj.prototype._createChart &&
       obj.prototype.populateSeries &&
       obj.prototype.updateColor &&
       obj.prototype.updateData &&
       obj.prototype.clear) {
      chartTypes[type] = obj;
    }
    return ChartCreator;
  }

  function create(type, properties) {
    return chartTypes[type] ? new chartTypes[type](properties) : null;
  }

  return {
    register: register,
    create: create
  };
})();
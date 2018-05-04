var InstructionsChart = (function() {
  'use strict';

  function InstructionsChart(args) {
    // enforces new
    if (!(this instanceof InstructionsChart)) {
      return new InstructionsChart(args);
    }
    this.options = [];
    this.containerClass = '';
  }

  InstructionsChart.prototype.updateColor = function(color) {
    //...
  };

  InstructionsChart.prototype.updateData = function(data) {
    //...
  };

  InstructionsChart.prototype.populateSeries = function(options) {
    this.options = options;
  };

  InstructionsChart.prototype.create = function(options, containerClass) {
    this.populateSeries(options);
    this.containerClass = containerClass;
    this._createChart();
  };

  InstructionsChart.prototype.clear = function() {
    $('.' + this.containerClass).empty();
  };

  InstructionsChart.prototype._createChart = function() {
    $('.' + this.containerClass).empty();
    var $optionItem;
    for(var i = 1; i <= this.options.length; ++i) {
      $optionItem = $('.templates .instructions-item').clone();
      $optionItem.find('.list-instructions__text .badge').text(i);
      $optionItem.find('.list-instructions__title').text(this.options[i-1]);
      $('.' + this.containerClass).append($optionItem);
    }
  };

  return InstructionsChart;
}());
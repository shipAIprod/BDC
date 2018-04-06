var InstructionsChart = (function() {
  'use strict';

  function InstructionsChart(args) {
    // enforces new
    if (!(this instanceof InstructionsChart)) {
      return new InstructionsChart(args);
    }
    this.chart = null;
    this.series;
    this.containerClass = '';
    this.selectedColorScheme = 'default';
    this.colors = {
      default: [
        'rgba(229,57,53,0.7)',
        'rgba(30,136,229,0.7)',
        'rgba(67,160,71,0.7)',
        'rgba(230,81,0,0.7)',
        'rgba(94,53,177,0.7)',
        'rgba(209,110,246,0.7)',
        'rgba(248,236,152,0.7)',
        'rgba(136,197,48,0.7)',
        'rgba(68,135,235,0.7)',
        'rgba(255,196,37,0.7)',
        'rgba(211,65,74,0.7)'
      ],
      blue: ['rgba(75,139,238,.8)'],
      gold: ['rgba(205,142,36,.8)']
    };
  }

  InstructionsChart.prototype.updateData = function(results) {
    if (!this.chart) return;
    this.populateSeries(results);
  };

  InstructionsChart.prototype.updateColor = function(colorScheme) {
    //
  };

  InstructionsChart.prototype.populateSeries = function(options, results) {
    this.series = [];
    for (var i = 0; i < options.length; ++i) {
      this.series.push({
        name: options[i],
        y: results[i] || 0,
        color: this.colors[this.selectedColorScheme][i % this.colors[this.selectedColorScheme].length]
      });
    }
  };

  InstructionsChart.prototype.create = function(options, results, containerClass) {
    this.populateSeries(options, results);
    this.containerClass = containerClass;
    this._createChart();
    this._createLegend();
  };

  InstructionsChart.prototype._createLegend = function() {
    //
  };

  InstructionsChart.prototype._createChart = function() {
    //
  };

  return InstructionsChart;
}());
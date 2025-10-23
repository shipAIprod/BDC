var ColumnChart = (function(hCharts) {
  'use strict';

  function ColumnChart(args) {
    // enforces new
    if (!(this instanceof ColumnChart)) {
      return new ColumnChart(args);
    }
    this.chart = null;
    this.series;
    this.defaultAnimation = {
      duration: 1000
    };
    this.animation;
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
        'rgba(211,65,74,0.7)',
        'rgba(29,255,29,0.7)',
        'rgba(251,0,229,0.7)',
        'rgba(81,183,150,0.7)',
        'rgba(120,12,237,0.7)',
        'rgba(255,191,3,0.7)',
        'rgba(214,29,29,0.7)',
        'rgba(0,151,45,0.7)',
        'rgba(25,229,158,0.7)',
        'rgba(224,74,27,0.7)',
        'rgba(251,159,55,0.7)'
      ],
      blue: ['rgba(75,139,238,.8)'],
      gold: ['rgba(205,142,36,.8)']
    };
  }

  ColumnChart.prototype.updateData = function(results) {
    if (!this.chart) return;
    var newSeries = [];
    for (var i = 0; i < this.series.length; ++i) {
      newSeries.push({
        name: this.series[i].name,
        y: results[i] || 0,
        color: this.colors[this.selectedColorScheme][i % this.colors[this.selectedColorScheme].length]
      });
    }
    this.series = newSeries;
    this.chart.series[0].setData(this.series);
  };

  ColumnChart.prototype.updateColor = function(colorScheme, updateSeries) {
    if(typeof updateSeries !== 'boolean') {
      updateSeries = true;
    }
    colorScheme = colorScheme || 'default';
    for (var scheme in this.colors) {
      if (!this.colors.hasOwnProperty(scheme)) continue;
      if (scheme === colorScheme) {
        this.selectedColorScheme = colorScheme;
        break;
      }
    }

    updateSeries && this.updateSeriesColor();
  };

  ColumnChart.prototype.updateSeriesColor = function() {
    if (!this.chart) return;
    var newSeries = [];
    for (var i = 0; i < this.series.length; ++i) {
      newSeries.push({
        name: this.series[i].name,
        y: this.series[i].y,
        color: this.colors[this.selectedColorScheme][i % this.colors[this.selectedColorScheme].length]
      });
    }
    this.series = newSeries;
    this.chart.series[0].setData(this.series);
  };

  ColumnChart.prototype.populateSeries = function(options, results) {
    this.series = [];
    for (var i = 0; i < options.length; ++i) {
      this.series.push({
        name: options[i],
        y: results[i] || 0,
        color: this.colors[this.selectedColorScheme][i % this.colors[this.selectedColorScheme].length]
      });
    }
  };

  ColumnChart.prototype.reflow = function() {
    this.chart && this.chart.reflow();
  };

  ColumnChart.prototype.clear = function() {
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
  };

  ColumnChart.prototype.create = function(data) {
    this.updateColor(data.colorScheme, false);
    this.populateSeries(data.options, data.results);
    if(data.animate && data.animate === 'polling') {
      this.animation = false;
    } else {
      this.animation = this.defaultAnimation;
    }
    this.containerClass = data.containerClass;
    this._createChart();
    if(data.mediumsEnabled.sms) {
      this._createLegend();
    } else {
      this._hideLegend();
    }
  };

  ColumnChart.prototype._createLegend = function() {
    var $legendItem;
    $('.column-votes li').remove();

    $(this.series).each(function(index, value) {
      $legendItem = $('.templates .column-legend-item').clone();
      $legendItem.find('.badge').text(index + 1);
      $('.column-votes ul').append($legendItem);
    });
    $('.column-votes').show();
  };

  ColumnChart.prototype._hideLegend = function() {
    $('.column-votes').hide();
  };

  ColumnChart.prototype._createChart = function() {
    var self = this;
    this.clear();
    this.chart = hCharts.chart(this.containerClass, {
      chart: {
        backgroundColor: null,
        plotBackgroundColor: null,
        plotBorderWidth: null,
        plotShadow: false,
        type: 'column',
        marginBottom: 75,
        style: {
          fontFamily: 'Rubik'
        }
      },
      title: {
        text: null
      },
      credits: {
        enabled: false
      },
      xAxis: {
        type: 'category',
        labels: {
          rotation: 0,
          align: 'center',
          style: {
            fontSize: '24px',
            fontFamily: 'Arial',
            fontWeight: '700',
            color: '#111',
            textOverflow: 'none',
            textAlign: 'center'
          },
        },
      },
      yAxis: {
        min: 0,
        max: (typeof window !== 'undefined' && window.PollStore &&
          window.PollStore.type && window.PollStore.type() === 'ranking') ? null : 100,
        gridLineColor: 'rgba(0,0,0,.3)',
        title: {
          text: ""
        },
        labels: {
          style: {
            fontSize: '18px'
          }
        }
      },
      legend: {
        enabled: false
      },
      tooltip: {
        enabled: false
      },
      plotOptions: {
        column: {
          borderWidth: 0,
        },
        series: {
          animation: this.animation
        }
      },
      series: [{
        data: this.series,
        dataLabels: {
          enabled: true,
          format: (typeof window !== 'undefined' && window.PollStore &&
            window.PollStore.type && window.PollStore.type() === 'ranking') ? '{y}' : '{y}%',
          useHTML: true,
          padding: 0,
          allowOverlap: true,
          style: {
            fontWeight: '500',
            fontSize: '1.8em'
          }
        }
      }]
    });
  };

  return ColumnChart;
}(Highcharts));

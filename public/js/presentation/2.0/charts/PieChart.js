var PieChart = (function(hCharts) {
  'use strict';

  function PieChart(args) {
    // enforces new
    if (!(this instanceof PieChart)) {
      return new PieChart(args);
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

  PieChart.prototype.updateData = function(results) {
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

  PieChart.prototype.updateColor = function(colorScheme, updateSeries) {
    if(typeof updateSeries !== 'boolean') {
      updateSeries = true;
    }
    colorScheme = colorScheme || 'default';
    for (var scheme in this.colors) {
      if (!this.colors.hasOwnProperty(scheme)) continue;
      if (scheme === colorScheme &&
          this.colors[scheme].length > 1) {
        this.selectedColorScheme = colorScheme;
        break;
      }
    }

    if(updateSeries) {
      this.updateSeriesColor();
      this._createLegend();
    }
  };

  PieChart.prototype.updateSeriesColor = function() {
    if(!this.chart) return;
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

  PieChart.prototype.populateSeries = function(options, results) {
    this.series = [];
    for (var i = 0; i < options.length; ++i) {
      this.series.push({
        name: options[i],
        y: results[i] || 0,
        color: this.colors[this.selectedColorScheme][i % this.colors[this.selectedColorScheme].length]
      });
    }
  };

  PieChart.prototype.reflow = function() {
    this.chart && this.chart.reflow();
  };

  PieChart.prototype.clear = function() {
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
  };

  PieChart.prototype.create = function(data) {
    this.updateColor(data.colorScheme, false);
    this.populateSeries(data.options, data.results);
    if(data.animate && data.animate === 'polling') {
      this.animation = false;
    } else {
      this.animation = this.defaultAnimation;
    }
    this.containerClass = data.containerClass;
    this._createChart();
    this._createLegend(data.mediumsEnabled);
  };

  PieChart.prototype._createLegend = function(mediumsEnabled) {
    var $legendItem;
    $('.pielegend li').remove();

    $(this.series).each(function(index, value) {
      $legendItem = $('.templates .pie-legend-item').clone();

      $legendItem.find('.badge').text(index + 1);
      $legendItem.find('.colorcircle').css({
        'background-color': value.color
      });
      if(!mediumsEnabled.sms) {
        $legendItem.find('.list-pielegend-text').remove();
      }
      $legendItem.find('.legend-option-text').text(value.name);

      $('.list-pielegend').append($legendItem);
    });
  };

  PieChart.prototype._createChart = function() {
    var self = this;
    if (this.chart) {
      this.clear();
    }
    this.chart = hCharts.chart(this.containerClass, {
      chart: {
        backgroundColor: null,
        plotBackgroundColor: null,
        plotBorderWidth: null,
        plotShadow: false,
        type: 'pie',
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
      tooltip: {
        enabled: false,
        pointFormat: '{series.name}: <b>{point.percentage:.1f}%</b>'
      },
      legend: {
        enabled: false,
        align: 'right',
        layout: 'vertical',
        verticalAlign: 'middle',
        useHTML: true,
        itemMarginTop: 3,
        itemMarginBottom: 3,
        itemStyle: {
          fontFamily: "Helvetica, Arial, sans-serif",
          fontWeight: 700,
          fontSize: '26px'
        }
      },
      plotOptions: {
        pie: {
          innerSize: '65%',
          borderWidth: 0,
          allowPointSelect: true,
          cursor: 'pointer',
          dataLabels: {
            enabled: true,
            connectorWidth: 0,
            distance: 10,
            padding: 0,
            useHTML: true,
            style: {
              fontSize: '1.8em'
            },
            formatter: function() {
              var isRankingPoll = typeof window !== 'undefined' && window.PollStore &&
                window.PollStore.type && window.PollStore.type() === 'ranking';
              if (isRankingPoll) {
                return this.y; // Show actual score for ranking polls
              } else {
                return parseInt(this.percentage) + '%';
              }
            }
          },
          showInLegend: true
        },
        series: {
          animation: this.animation
        }
      },
      series: [{
        name: 'Options',
        colorByPoint: true,
        data: this.series
      }]
    });
  };

  return PieChart;
}(Highcharts));

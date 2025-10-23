var BarChart = (function(hCharts) {
  'use strict';

  function BarChart(args) {
    // enforces new
    if (!(this instanceof BarChart)) {
      return new BarChart(args);
    }
    this.chart = null;
    this.categories;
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

  BarChart.prototype.updateData = function(results) {
    if (!this.chart) return;
    this.populateSeries(results);
    this.chart.series[0].setData(this.series);
  };

  BarChart.prototype.updateColor = function(colorScheme, updateSeries) {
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

  BarChart.prototype.updateSeriesColor = function() {
    if (!this.chart) return;
    var newSeries = [];
    for (var i = 0; i < this.series.length; ++i) {
      newSeries.push({
        y: this.series[i].y,
        color: this.colors[this.selectedColorScheme][i % this.colors[this.selectedColorScheme].length]
      });
    }
    this.series = newSeries;
    this.chart.series[0].setData(this.series);
  };

  BarChart.prototype.populateSeries = function(results) {
    var newSeries = [];
    for (var i = 0; i < results.length; ++i) {
      newSeries.push({
        y: results[i],
        color: this.colors[this.selectedColorScheme][i % this.colors[this.selectedColorScheme].length]
      });
    }
    this.series = newSeries;
  };

  BarChart.prototype.populateCategories = function(options) {
    this.categories = {};
    for (var i = 0; i < options.length; ++i) {
      if(!isNaN(+options[i])) {
        options[i] = ' ' + options[i];
      }
      this.categories[options[i]] = i + 1;
    }
  };

  BarChart.prototype.reflow = function() {
    this.chart && this.chart.reflow();
  };

  BarChart.prototype.clear = function() {
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
  };

  BarChart.prototype.create = function(data) {
    this.updateColor(data.colorScheme, false);
    this.populateCategories(data.options);
    this.populateSeries(data.results);
    if(data.animate && data.animate === 'polling') {
      this.animation = false;
    } else {
      this.animation = this.defaultAnimation;
    }
    this.containerClass = data.containerClass;
    this._createChart(data.mediumsEnabled);
  };

  BarChart.prototype._createChart = function(mediumsEnabled) {
    var self = this;
    if (this.chart) {
      this.clear();
    }

    // Check if this is a ranking poll to determine display format
    var isRankingPoll = typeof window !== 'undefined' && window.PollStore &&
      window.PollStore.type && window.PollStore.type() === 'ranking';
    var dataLabelFormat = isRankingPoll ? '{y}' : '{y}%';
    var yAxisMax = isRankingPoll ? null : 100; // Let ranking polls auto-scale

    this.chart = hCharts.chart(this.containerClass, {
      chart: {
        type: 'bar',
        backgroundColor: 'transparent',
        style: {
          fontFamily: 'Arial'
        }
      },
      title: {
        text: null
      },
      subtitle: {
        text: null
      },
      xAxis: {
        title: {
          text: null
        },
        tickLength: 0,
        lineColor: "#ccc",
        labels: {
          distance: 25,
          style: {
            fontWeight: 700,
            fontSize: '30px',
            color: '#222',
            x: 0
          },
          padding: 0,
          step: 1,
          useHTML: true,
          formatter: function() {
            var textingInstruction = '<span class="badgelabel">Text</span> <span class="badge">' +
              self.categories[this.value] + '</span>';
            if (mediumsEnabled.sms) {
              return textingInstruction + this.value;
            } else {
              return this.value;
            }
          }
        },
        categories: Object.keys(this.categories)
      },
      yAxis: {
        min: 0,
        max: yAxisMax,
        gridLineWidth: 1,
        gridLineColor: 'rgba(0,0,0,.3)',
        gridLineDashStyle: 'Dot',
        title: {
          text: '',
          align: 'high'
        }
      },
      tooltip: {
        enabled: false,
        borderColor: '#eee',
        borderWidth: 0,
        backgroundColor: '#fff',
        useHTML: true
      },
      plotOptions: {
        bar: {
          dataLabels: {
            enabled: true,
            format: dataLabelFormat,
            useHTML: true,
            style: {
              fontWeight: 700,
              fontSize: '1.8em',
            },
            padding: 2,
            allowOverlap: true,
            y: 9,
            verticalAlign: 'middle'
          },
          borderWidth: 0,
          groupPadding: 0.02,
          pointPadding: 0,
          maxPointWidth: 60,
          minPointLength: 10
        },
        series: {
          animation: this.animation
        }
      },
      legend: {
        enabled: false
      },
      credits: {
        enabled: false
      },
      series: [{
        name: 'Pollresults',
        data: this.series
      }]
    });
  };

  return BarChart;
}(Highcharts));

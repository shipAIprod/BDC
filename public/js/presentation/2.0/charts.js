var Charts = (function($, PollS, SettingsS, ChartC, BarC, PieC, ColumnC) {
  'use strict';
  var chartTypes = {
    bar: {
      template: BarC,
      buttonClass: 'btn-linechart',
      containerClass: 'presentationchart--line',
      handle: null,
      resultsUpToDate: false,
      pollDataUpToDate: false
    },
    pie: {
      template: PieC,
      buttonClass: 'btn-piechart',
      containerClass: 'presentationchart--pie',
      handle: null,
      resultsUpToDate: false,
      pollDataUpToDate: false
    },
    column: {
      template: ColumnC,
      buttonClass: 'btn-columnchart',
      containerClass: 'presentationchart--column',
      handle: null,
      resultsUpToDate: false,
      pollDataUpToDate: false
    },
    instructions: {
      template: ColumnC,
      buttonClass: 'switch--instructions',
      containerClass: 'presentationchart--instructions',
      handle: null,
      resultsUpToDate: false,
      pollDataUpToDate: false
    }
  };
  var supportedColors = ['default', 'blue', 'gold'];
  var activeChart;
  var selectedColor;

  function initialize() {
    setupCharts();

    PollS.register([
      {
        name: 'newActive',
        callback: onPollUpdate
      },
      {
        name: 'change',
        callback: onPollUpdate
      },
      {
        name: 'results',
        callback: onPollResults
      }
    ]);
    $('.line-votes, .pie-info, .pielegend, .column-votes').hide();
    setupListeners();
  }

  function setupCharts() {
    for(var type in chartTypes) {
      if(!chartTypes.hasOwnProperty(type)) continue;
      ChartC.register(type, chartTypes[type].template);
      chartTypes[type].handle = ChartC.create(type);
    }
    activeChart = chartTypes.bar;
  }

  function onPollResults(data) {
    // Update active chart
    activeChart.handle.updateData(PollS.results());
  }

  function onPollUpdate(data) {
    var options = PollS.options();
    var results = PollS.results();
    if(!results.length) {
      for(var i = 0; i < options.length; ++i) {
        results.push(0);
      }
    }
    activeChart.handle.create(options, results, activeChart.containerClass, selectedColor);
  }

  function reflow() {
    if(!activeChart || !activeChart.handle) return;
    activeChart.handle.reflow();
  }

  function initUI() {
    var type = '';
    if(SettingsS.get('chartType') &&
       chartTypes[SettingsS.get('chartType')] &&
       activeChart !== chartTypes[SettingsS.get('chartType')]) {
      type = SettingsS.get('chartType');
      activeChart = chartTypes[SettingsS.get('chartType')];
      updateVisibleChart(SettingsS.get('chartType'), true);
    }
    setTimeout(function() {
      // Give time for HighCharts to get setup
      if(SettingsS.get('chartColor') &&
         supportedColors.indexOf(SettingsS.get('chartColor')) !== -1 &&
         selectedColor !== SettingsS.get('chartColor')) {
        updateChartColor(SettingsS.get('chartColor'), true, type === 'pie');
      }
    }, 1000);
  }

  function setupListeners() {
    $('.btn-group .btn').on('click', function(e) {
      e.preventDefault();
      $(this).closest('.btn-group').find('.btn').removeClass('active');
      $(this).addClass('active');
    });

    $('.list-colordots a').on('click', function (e) {
      e.preventDefault();
      $('.list-colordots a').removeClass('active');
      $(this).addClass('active');
    });

    $('.btn-defaulttheme').on('click', function(e) {
      e.preventDefault();
      updateChartColor('default');
    });

    $('.btn-bluetheme').on('click', function(e) {
      e.preventDefault();
      updateChartColor('blue');
    });

    $('.btn-goldtheme').on('click', function(e) {
      e.preventDefault();
      updateChartColor('gold');
    });

    $('.btn-group-charttype').on('click', 'a.btn', function(e) {
      e.preventDefault();
      var selectedType = null;
      for(var type in chartTypes) {
        if(!chartTypes.hasOwnProperty(type)) continue;
        if($(this).hasClass(chartTypes[type].buttonClass)) {
          if(activeChart === chartTypes[type]) return;
          selectedType = type;
          break;
        }
      }
      selectedType && updateVisibleChart(selectedType);
    });
  }

  function updateChartColor(color, init, skipUpdateChart) {
    selectedColor = color;
    !skipUpdateChart && activeChart.handle.updateColor(selectedColor);

    !init && SettingsS.set('chartColor', selectedColor);
    $('.btn-' + color + 'theme').closest('.btn-group').find('.btn').removeClass('active');
    $('.btn-' + color + 'theme').closest('.list-colordots').find('a').removeClass('active');
    $('.btn-' + color + 'theme').addClass('active');
  }

  function updateVisibleChart(type, init) {
    activeChart = chartTypes[type];
    $('.presentationchart, .line-votes, .pie-info, .pielegend, .column-votes').hide();
    $('.chart-theme-tab').show();
    var color = (type === 'pie') ? 'default' : selectedColor;
    activeChart.handle.create(PollS.options(), PollS.results(), activeChart.containerClass, color);

    $('.' + activeChart.buttonClass).closest('.btn-group').find('.btn').removeClass('active');
    $('.' + activeChart.buttonClass).addClass('active');
    !init && SettingsS.set('chartType', type);

    switch(type) {
      case 'bar':
        $('.presentation__chart .presentationchart--line').show();
        break;
      case 'pie':
        $('.chart-theme-tab').removeClass('active');
        $('.chart-type-tab').addClass('active');
        $('#theme').removeClass('active');
        $('#type').addClass('active');
        $('.chart-theme-tab').hide();
        $('.presentation__chart .presentationchart--pie, .presentation__chart .pielegend').show();
        break;
      case 'column':
        $('.presentation__chart .presentationchart--column, .presentation__chart .column-votes').show();
        break;
    }
  }

  return {
    init: initialize,
    reflow: reflow,
    initUI: initUI
  };
})(jQuery, PollStore, PageSettingsStore, ChartCreator, BarChart, PieChart, ColumnChart);
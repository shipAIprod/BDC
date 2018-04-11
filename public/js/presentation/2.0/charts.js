var Charts = (function($, PollS, ChartC, BarC, PieC, ColumnC) {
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

  function setupListeners() {

    $('.list-colordots a').on('click', function (e) {
      e.preventDefault();

      $('.list-colordots a').removeClass('active');
      $(this).addClass('active');
    });

    $('.btn-defaulttheme').on('click', function(e) {
      e.preventDefault();
      activeChart.handle.updateColor();
      selectedColor = '';
    });

    $('.btn-bluetheme').on('click', function(e) {
      e.preventDefault();
      activeChart.handle.updateColor('blue');
      selectedColor = 'blue';
    });

    $('.btn-goldtheme').on('click', function(e) {
      e.preventDefault();
      activeChart.handle.updateColor('gold');
      selectedColor = 'gold';
    });

    $('.btn-group-charttype').on('click', 'a.btn', function(e) {
      e.preventDefault();
      var type;
      for(type in chartTypes) {
        if(!chartTypes.hasOwnProperty(type)) continue;
        if($(this).hasClass(chartTypes[type].buttonClass)) {
          if(activeChart === chartTypes[type]) return;
          activeChart = chartTypes[type];
          break;
        }
      }
      $('.presentationchart, .line-votes, .pie-info, .pielegend, .column-votes').hide();
      $('.chart-theme-tab').show();
      var color = (type === 'pie') ? '' : selectedColor;
      activeChart.handle.create(PollS.options(), PollS.results(), activeChart.containerClass, color);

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
    });
  }

  return {
    init: initialize,
    reflow: reflow
  };
})(jQuery, PollStore, ChartCreator, BarChart, PieChart, ColumnChart);
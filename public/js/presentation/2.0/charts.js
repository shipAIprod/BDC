var Charts = (function($, PollS, SettingsS, ChartC, BarC, PieC, ColumnC, InstructionsC) {
  'use strict';
  var chartTypes = {
    bar: {
      template: BarC,
      buttonClass: 'btn-linechart',
      containerClass: 'presentationchart--line',
      handle: null,
      type: 'bar',
      resultsUpToDate: false,
      pollDataUpToDate: false
    },
    pie: {
      template: PieC,
      buttonClass: 'btn-piechart',
      containerClass: 'presentationchart--pie',
      handle: null,
      type: 'pie',
      resultsUpToDate: false,
      pollDataUpToDate: false
    },
    column: {
      template: ColumnC,
      buttonClass: 'btn-columnchart',
      containerClass: 'presentationchart--column',
      handle: null,
      type: 'column',
      resultsUpToDate: false,
      pollDataUpToDate: false
    },
    instructions: {
      template: InstructionsC,
      buttonClass: 'switch--instructions',
      containerClass: 'list-instructions',
      handle: null,
      type: 'instructions',
      resultsUpToDate: false,
      pollDataUpToDate: false
    }
  };
  var supportedColors = ['default', 'blue', 'gold'];
  var activeChart;
  var selectedColor;

  function initialize() {
    console.log('=== CHARTS: initialize called ===');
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
    console.log('=== CHARTS: registered for results events ===');
    setupListeners();
  }

  function tearDown() {
    activeChart.handle.clear();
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
    console.log('=== CHARTS: onPollResults called ===');
    console.log('Charts: onPollResults called with data:', data);
    console.log('Charts: PollS.type():', PollS.type());
    if(PollS.type() !== 'poll' && PollS.type() !== 'ranking') {
      console.log('Charts: Poll type not supported, returning');
      return;
    }
    console.log('Charts: Updating chart data with results:', PollS.results());
    activeChart.handle.updateData(PollS.results());
  }

  function onPollUpdate(data) {
    console.log('🔥 CHARTS: onPollUpdate called - Poll type:', PollS.type());
    console.log('🔥 CHARTS: onPollUpdate data:', data);

    if(PollS.type() !== 'poll' && PollS.type() !== 'ranking') {
      console.log('🔥 CHARTS: Poll type not supported, returning');
      return;
    }

    // Check if this is a ranking poll change event with vote data
    if(PollS.type() === 'ranking' && data && data.set) {
      console.log('🔥 CHARTS: RANKING POLL - Updating chart with vote data:', data.set);
      activeChart.handle.updateData(data.set);
    } else {
      console.log('🔥 CHARTS: REGULAR POLL - Initializing UI');
      initUI();
    }
  }

  function reflow() {
    if(!activeChart || !activeChart.handle) return;
    activeChart.handle.reflow();
  }

  function initUI() {
    if(SettingsS.get('chartType') &&
       chartTypes[SettingsS.get('chartType')]) {
      activeChart = chartTypes[SettingsS.get('chartType')];
      updateChartButtonUI();
    }
    if(SettingsS.get('showInstructions')) {
      showInstructions(true);
    } else {
      setActiveChart(true);
    }
    if(SettingsS.get('chartColor') &&
       supportedColors.indexOf(SettingsS.get('chartColor')) !== -1 &&
       selectedColor !== SettingsS.get('chartColor')) {
      updateChartColor(SettingsS.get('chartColor'), true);
    }
  }

  function setupListeners() {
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

    $('.' + chartTypes.instructions.buttonClass).on('change', function (e) {
      e.preventDefault();
      if($(this).closest('.fs-checkbox').hasClass('fs-checkbox-checked')) {
        showInstructions();
      } else {
        setActiveChart();
      }
    });

    $('.btn-group-charttype').on('click', 'a.btn', function(e) {
      e.preventDefault();
      for(var type in chartTypes) {
        if(!chartTypes.hasOwnProperty(type)) continue;
        if($(this).hasClass(chartTypes[type].buttonClass)) {
          if(activeChart === chartTypes[type]) return;
          activeChart = chartTypes[type];
          break;
        }
      }
      setActiveChart();
    });
  }

  function showInstructions(init) {
    init && $('.' + chartTypes.instructions.buttonClass).prop('checked', true).checkbox('update');
    $('.presentationchart:not(.chart-container), .pielegend, .column-votes').hide();
    removeColorTab();
    chartTypes.instructions.handle.create({
      options: PollS.options(),
      containerClass: chartTypes.instructions.containerClass
    });
    $('.presentation__chart .presentationchart--instructions').show();
    !init && SettingsS.set('showInstructions', true);
  }

  function updateChartColor(color, init) {
    selectedColor = color;
    if(activeChart.type !== 'pie') {
      activeChart.handle.updateColor(selectedColor);
    }
    !init && SettingsS.set('chartColor', selectedColor);
    $('.btn-' + color + 'theme').closest('.btn-group').find('.btn').removeClass('active');
    $('.btn-' + color + 'theme').closest('.list-colordots').find('a').removeClass('active');
    $('.btn-' + color + 'theme').addClass('active');
  }

  function setActiveChart(init) {
    createActiveChart();
    !init && SettingsS.set('chartType', activeChart.type);
    !init && SettingsS.set('showInstructions', false);
    switchToActiveChart();
  }

  function createActiveChart() {
    var options = PollS.options();
    var results = PollS.results();
    if(!results.length) {
      for(var i = 0; i < options.length; ++i) {
        results.push(0);
      }
    }
    var color = (activeChart.type === 'pie') ? 'default' : selectedColor;
    activeChart.handle.create({
      options: options,
      results: results,
      containerClass: activeChart.containerClass,
      colorScheme: color,
      animate: PollS.mode(),
      mediumsEnabled: PollS.mediumState()
    });
    adjustChartHeight(options.length);
  }

  function updateChartButtonUI() {
    $('.' + activeChart.buttonClass).closest('.btn-group').find('.btn').removeClass('active');
    $('.' + activeChart.buttonClass).addClass('active');
  }

  function removeColorTab() {
    $('.chart-theme-tab').removeClass('active');
    $('.chart-type-tab').addClass('active');
    $('#theme').removeClass('active');
    $('#type').addClass('active');
    $('.chart-theme-tab').hide();
    $('.list-colordots').hide();
  }

  function switchToActiveChart() {
    $('.presentationchart:not(.chart-container), .pielegend, .column-votes').hide();
    $('.' + chartTypes.instructions.buttonClass).prop('checked', false).checkbox('update');
    $('.chart-theme-tab').show();
    $('.list-colordots').show();
    updateChartButtonUI();

    switch(activeChart.type) {
      case 'bar':
        $('.presentation__chart .presentationchart--line').show();
        break;
      case 'pie':
        removeColorTab();
        $('.presentation__chart .presentationchart--pie, .presentation__chart .pielegend').show();
        break;
      case 'column':
        $('.presentation__chart .presentationchart--column, .presentation__chart .column-votes').show();
        break;
    }
  }

  function adjustChartHeight(numOptions) {
    if(activeChart.type === 'bar') {
      var optionHeight = 37;
      var optionGapHeight = 19;
      var paddingHeight = 58;

      if(numOptions < 8) {
        $('.presentation__chart').removeClass('presentation__chart--scrollable');
        $('.presentation__chart').css({'min-height': 'unset'});
      } else {
        $('.presentation__chart').addClass('presentation__chart--scrollable');
        $('.presentation__chart').css({'min-height': (optionHeight * numOptions + optionGapHeight * (numOptions - 1) + paddingHeight) + 'px'});
      }
    } else if(activeChart.type === 'pie') {
      if(numOptions < 10) {
        $('.pielegend ul').removeClass('pie-legend-scrollable');
      } else {
        $('.pielegend ul').addClass('pie-legend-scrollable');
      }
    } else if(activeChart.type === 'column') {
      // TODO: This will require horizontal scrolling, may also need to account for option text length
    }
    setTimeout(function() {
      reflow();
    }, 500);
  }

  return {
    init: initialize,
    reflow: reflow,
    clear: tearDown
  };
})(jQuery, PollStore, PageSettingsStore, ChartCreator, BarChart, PieChart, ColumnChart, InstructionsChart);

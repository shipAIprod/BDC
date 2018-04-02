var Charts = (function($, pollM, highCharts) {
  'use strict';
  var PieChartController = new PieChart(highCharts);
  // var LineChartController = new PieChart();
  // var BarChartController = new PieChart();

  function initialize() {
    pollM.register([{
        name: 'change',
        callback: function(data) {
          onEvent('change', data);
        }
      },
      {
        name: 'results',
        callback: function(data) {
          onEvent('results', data);
        }
      }
    ]);
    setupListeners();
  }

  function onEvent(eventName, data) {
    if (eventName === 'change') {
      PieChartController.onPollUpdate(data);
    } else if (eventName === 'change') {
      PieChartController.onPollResults(data);
    }
  }

  function setupListeners() {
    $('.btn-defaulttheme').on('click', function() {
      //
    });

    $('.btn-bluetheme').on('click', function() {
      //
    });

    $('.btn-goldtheme').on('click', function() {
      //
    });

    $('.btn-piechart').on('click', function(e) {
      /*
      $('.presentationchart--line, .presentationchart--column, .column-votes, .btn-group-rich-colors, .line-votes').fadeOut(200, function() {
        $('.presentationchart--pie, .pie-info, .pielegend').fadeIn(200, function() {

          //-- Create pie chart if it's
          //-- created already
          if (!piechartactive) {
            createPie(piedata);
            piechartactive = true;
          } else {
            activechart = pie;
          }

        });
      });
      */
    });

    $('.btn-linechart').on('click', function(e) {
      /*
      $('.presentationchart--pie, .presentationchart--column, .column-votes, .pie-info, .pielegend').fadeOut(200, function() {
        $('.presentationchart--line, .line-votes, .btn-group-rich-colors').fadeIn(200);
        activechart = line;
      });
      */
    });

    $('.btn-columnchart').on('click', function(e) {
      /*
      $('.presentationchart--line, .presentationchart--pie, .line-votes, .pie-info, .pielegend').fadeOut(200, function() {
        $('.presentationchart--column, .column-votes, .btn-group-rich-colors').fadeIn(200, function() {

          //-- Create pie chart if it's
          //-- created already
          if (!columnchartactive) {
            createColumn(columndata);
            columnchartactive = true;
          } else {
            activechart = column;
          }

        });
      });
      */
    });
  }

  return {
    init: initialize
  };
})(jQuery, PollStore, Highcharts);
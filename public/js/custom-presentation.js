// JavaScript Document
$(document).ready(function($) {

  var votes = {};

  // get pollInfo data to Show it
  $('.list-voteoptions__link.url').attr('href', 'http://' + window.location.host + '/s/play/' + user.accountName);
  $('.list-voteoptions__link.url').text('http://' + window.location.host + '/play/' + user.accountName);

  //-- Nice Switch button
  $('input[type="checkbox"].switch').checkbox({
    toggle: true
  });


  //-- Toggleable buttons
  $('.btn--toggle').on('click', function(e){
    e.preventDefault();
    // $(this).toggleClass('alternatestate');
  });

  //-- Toggle button group
  $('.btn-group').each(function(){

    var group = $(this);
    var groupbtns = group.find('.btn');

    groupbtns.on('click', function(e){
      e.preventDefault();
      groupbtns.removeClass('active');
      $(this).addClass('active');
    });

  });


  $.ajax({
    url: apiPath + 'api/v1/users/me',
    type: 'GET',
    contentType: 'application/json',
    headers: {"Authorization": 'bearer ' + localStorage.getItem('token')},
    success: function(response) {
      console.log(response, pollInfo.current.userId);
      if (response.id === parseInt(pollInfo.current.userId)) {
        $('.presentation__head').css('display', 'flex');
      }
    },
    error: function(err) {
      if (err.status === 401) {
        $('.presentation__head').remove();
      }
    }
  });

  //-- FullScreen more
  $('.btn-fullscreen').on('click', function(e){
    e.preventDefault();
    toggleFullScreen();
  });

  //-- Switch to fullscreen mode
  function toggleFullScreen() {
    if (!document.fullscreenElement &&
        !document.mozFullScreenElement && !document.webkitFullscreenElement && !document.msFullscreenElement ) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen();
      } else if (document.documentElement.msRequestFullscreen) {
        document.documentElement.msRequestFullscreen();
      } else if (document.documentElement.mozRequestFullScreen) {
        document.documentElement.mozRequestFullScreen();
      } else if (document.documentElement.webkitRequestFullscreen) {
        document.documentElement.webkitRequestFullscreen(Element.ALLOW_KEYBOARD_INPUT);
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
      } else if (document.mozCancelFullScreen) {
        document.mozCancelFullScreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    }
  }

  //-- Add body class in fullscreen mode
  $(document).on('webkitfullscreenchange mozfullscreenchange fullscreenchange MSFullscreenChange', function(){
    $('body').toggleClass('fullscreen');

  });


  //-- All colors picked by Belal
  var allcolors = ['rgba(245,99,106,0.8)', 'rgba(245,163,122,0.8)', 'rgba(128,192,227,0.8)', 'rgba(170,242,149,0.8)','rgba(209,110,246,0.8)','rgba(248,236,152,0.8)','rgba(136,197,48,0.8)','rgba(68,135,235,0.8)','rgba(255,196,37,0.8)','rgba(211,65,74,0.8)'];


  //-- Visual theme change
  $('.switch--theme').on('change', function(){
    $('body').toggleClass('darktheme');

    var chart = $('#presentationchart--line').highcharts();

    //-- Switch chart style when switching theme
    /*
    if ($('body').hasClass('darktheme'))
    {
      var barnewseries = [{
        name: 'Pollresults',
        data: [
          {y: 32, color: 'rgba(246,168,33,0.7)'},
          {y: 56, color: 'rgba(246,168,33,0.7)'},
          {y: 12, color: 'rgba(246,168,33,0.7)'},
          {y: 32, color: 'rgba(246,168,33,0.7)'},
          {y: 56, color: 'rgba(246,168,33,0.7)'},
          {y: 12, color: 'rgba(246,168,33,0.7)'},
          {y: 12, color: 'rgba(246,168,33,0.7)'},
          {y: 32, color: 'rgba(246,168,33,0.7)'},
          {y: 56, color: 'rgba(246,168,33,0.7)'},
          {y: 12, color: 'rgba(246,168,33,0.7)'}
        ]
      }];

      chart.update({
        plotOptions: {
          bar: {
            borderRadius: '1%'
          },
        },
        yAxis: {
          gridLineColor: 'rgba(255,255,25,.25)',
        },
        series: barnewseries
      });

    }
    else
    {
      var barnewseries = [{
        name: 'Pollresults',
        data: [
          {y: 32, color: 'rgba(229, 57, 53, 0.7)'},
          {y: 56, color: 'rgba(30, 136, 229, 0.7)'},
          {y: 12, color: 'rgba(67, 160, 71, 0.7)'},
          {y: 32, color: 'rgba(230, 81, 0, 0.7)'},
          {y: 56, color: 'rgba(94, 53, 177, 0.7)'},
          {y: 12, color: 'rgba(216, 27, 96, 0.7)'},
          {y: 12, color: 'rgba(57, 73, 171, 0.7)'},
          {y: 32, color: 'rgba(244, 81, 30, 0.7)'},
          {y: 56, color: 'rgba(142, 36, 170, 0.7)'},
          {y: 12, color: 'rgba(48, 79, 254, 0.7)'}
        ]
      }];


      chart.update({
        plotOptions: {
          bar: {
            borderRadius: '4%'
          },
        },
        yAxis: {
          gridLineColor: 'rgba(0,0,0,.3)',
        },
        series: barnewseries
      });

    } */



  });



  //-- Switch between line / pie chart
  var piechartactive = false;

  function stopPoll($target) {
    $.ajax({
      url: apiPath + 'api/v1/poll/stop',
      type: 'PUT',
      data: JSON.stringify({pollId: parseInt(pollInfo.current.id)}),
      contentType: 'application/json',
      headers: {"Authorization": 'bearer ' + localStorage.getItem('token')},
      success: function(response) {
        pollInfo.current.isActive = false;
        $target.removeClass('alternatestate');
        $('.badge-success').removeClass('badge-success').addClass('badge-warn').html('Not Active Poll');
      }
    });
  }

  function startPoll($target) {
    $.ajax({
      url: apiPath + 'api/v1/poll/activate',
      type: 'PUT',
      data: JSON.stringify({pollId: parseInt(pollInfo.current.id)}),
      contentType: 'application/json',
      headers: {"Authorization": 'bearer ' + localStorage.getItem('token')},
      success: function(response) {
        pollInfo.current.isActive = true;
        $target.addClass('alternatestate');
        $('.badge-warn').removeClass('badge-warn').addClass('badge-success').html('Active Poll');
      }
    });
  }


  $('.btn-startpoll').on('click', function() {
    let $target = $(this);
    if ($target.hasClass('alternatestate')) {
      stopPoll($target);
    } else {
      startPoll($target);
    }
  });

  $('.btn-piechart').on('click', function (e) {
    $('.presentationchart--line').fadeOut(200, function () {
      $('.presentationchart--pie').fadeIn(200, function () {

        //-- Create pie chart if it's
        //-- created already
        if (!piechartactive)
        {
          var pieData = [];
    var categories = [];
    var votingData = {};
    var pollOptions = pollInfo.current.poll_questions[0].poll_options;
    var i = 0;
    var colors = ['rgba(229, 57, 53, 0.7)', 'rgba(30, 136, 229, 0.7)', 'rgba(67, 160, 71, 0.7)', 'rgba(230, 81, 0, 0.7)', 'rgba(94, 53, 177, 0.7)', 'rgba(255, 255, 0, 0.7)', 'rgba(0, 151, 167, 0.7)', 'rgba(100, 221, 23, 0.7)', 'rgba(197, 17, 98, 0.7)', 'rgba(48, 79, 254, 0.7)'];
      $.get(apiPath + 'api/v1/poll/vote/percentages', {
        id: pollInfo.current.id
      }, function(data) {
        votes = data;
        for(var opt in pollOptions) {
          var optionData = {};
          votingData[pollOptions[opt].optionText] = i.toString();
          optionData['name'] = pollOptions[opt].optionText;
          optionData['y'] = votes['id' + pollOptions[i].id];
          optionData['color'] = colors[i];
          i++;
          categories.push(pollOptions[opt].optionText);
          pieData.push(optionData);
        }

          /*var piedata = [{
            name: "I am absolutely for that",
            y: 32,
            color: 'rgba(229, 57, 53, 0.7)'
          }, {
            name: "Totally against!",
            y: 56,
            color: 'rgba(30, 136, 229, 0.7)'
          }, {
            name: "I don't know",
            y: 12,
            color: 'rgba(67, 160, 71, 0.7)'
          },{
            name: "I am absolutely for that",
            y: 32,
            color: 'rgba(230, 81, 0, 0.7)'
          }, {
            name: "Totally against!",
            y: 56,
            color: 'rgba(94, 53, 177, 0.7)'
          }, {
            name: "I don't know",
            y: 12,
            color: 'rgba(216, 27, 96, 0.7)'
          },{
            name: "I am absolutely for that",
            y: 32,
            color: 'rgba(57, 73, 171, 0.7)'
          }, {
            name: "Totally against!",
            y: 56,
            color: 'rgba(244, 81, 30, 0.7)'
          }, {
            name: "I don't know",
            y: 12,
            color: 'rgba(142, 36, 170, 0.7)'
          }, {
            name: "I don't know",
            y: 12,
            color: 'rgba(48, 79, 254, 0.7)'
          }];*/



          Highcharts.chart('presentationchart--pie', {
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
              align: 'right',
              layout: 'vertical',
              verticalAlign: 'middle',
              useHTML: true,
              itemMarginTop: 3,
              itemMarginBottom: 3,
              itemStyle: {
                fontWeight: 500,
                fontSize: 17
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
                  useHTML: true,
                  formatter: function(){
                    return parseInt(this.percentage) + '%'
                  }
                },
                showInLegend: true
              }
            },
            series: [{
                name: 'Brands',
                colorByPoint: true,
                data: pieData
              }]
          });
          });

          piechartactive = true;

        }

      });
    });
  });


  $('.btn-linechart').on('click', function(e){
    $('.presentationchart--pie').fadeOut(200, function(){
      $('.presentationchart--line').fadeIn(200)
    });
  });



  /*-- Line Chart --*/
  if ($('.presentationchart--line').length != 0)
  {
    var chartData = [];
    var categories = [];
    var votingData = {};
    var pollOptions = pollInfo.current.poll_questions[0].poll_options;
    var i = 0;
    var colors = ['rgba(229, 57, 53, 0.7)', 'rgba(30, 136, 229, 0.7)', 'rgba(67, 160, 71, 0.7)', 'rgba(230, 81, 0, 0.7)', 'rgba(94, 53, 177, 0.7)', 'rgba(255, 255, 0, 0.7)', 'rgba(0, 151, 167, 0.7)', 'rgba(100, 221, 23, 0.7)', 'rgba(197, 17, 98, 0.7)', 'rgba(48, 79, 254, 0.7)'];
      $.get(apiPath + 'api/v1/poll/vote/percentages', {
        id: pollInfo.current.id
      }, function(data) {
        votes = data;
    for(var opt in pollOptions) {
      var percentage = {};
      votingData[pollOptions[opt].optionText] = i.toString();
      percentage['y'] = votes['id' + pollOptions[i].id];
      percentage['color'] = colors[i];
      i++;
      categories.push(pollOptions[opt].optionText);
      chartData.push(percentage);
    }

    /*var votingData = {
      "I am absolutely for that": "1",
      "Totally against!": "2",
      "I don't know": "3",
      "I am absolutely for that 2": "4",
      "Totally against! 2": "5",
      "I don't know 2": "6",
      "I am absolutely for that 3": "7",
      "Totally against! 3": "8",
      "I don't know 3": "9",
      "I am absolutely for that 4": "10"
    };*/

    var barseries = [{
      name: 'Pollresults',
      data: chartData /*[
        {y: 32, color: 'rgba(229, 57, 53, 0.7)'},
        {y: 56, color: 'rgba(30, 136, 229, 0.7)'},
        {y: 12, color: 'rgba(67, 160, 71, 0.7)'}
        {y: 32, color: 'rgba(230, 81, 0, 0.7)'},
        {y: 56, color: 'rgba(94, 53, 177, 0.7)'},
        {y: 12, color: 'rgba(255, 255, 0, 0.7)'},
        {y: 12, color: 'rgba(0, 151, 167, 0.7)'},
        {y: 32, color: 'rgba(100, 221, 23, 0.7)'},
        {y: 56, color: 'rgba(197, 17, 98, 0.7)'},
        {y: 12, color: 'rgba(48, 79, 254, 0.7)'}
      ]*/
    }];



    Highcharts.chart('presentationchart--line', {
      chart: {
          type: 'bar',
          backgroundColor: "transparent",
          style: {
            fontFamily: 'Rubik'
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
              fontWeight: 500,
              fontSize: 17,
              color: '#222',
              align: 'left',
              x: 0,
              reserveSpace: true
            },
            useHTML: true,
            formatter: function () {
              return '<span class="badgelabel">Text</span> ' + '<span class="badge">' + votingData[this.value] + '</span>' + this.value;
            }
          },
          categories: categories //["I am absolutely for that", "Totally against!"], "I don't know","I am absolutely for that 2", "Totally against! 2", "I don't know 2","I am absolutely for that 3", "Totally against! 3", "I don't know 3","I am absolutely for that 4"]
      },
      yAxis: {
          min: 0,
          max: 100,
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
              format: "{y}%",
              useHTML: true,
              style: {
                fontWeight: 500,
                fontSize: 16
              }
            },
            borderWidth: 0,
            borderRadius: '4%',
            groupPadding: 0.02,
            pointPadding: 0,
            maxPointWidth: 60,
            minPointLength: 3
          }
      },
      legend: {
        enabled: false
      },
      credits: {
          enabled: false
      },
      series: barseries
    });

  });
  }

});

// JavaScript Document
$(document).ready(function($) {

  var votes = {};
  var colors = [
    'rgba(229, 57, 53, 0.7)',
    'rgba(30, 136, 229, 0.7)',
    'rgba(67, 160, 71, 0.7)',
    'rgba(230, 81, 0, 0.7)',
    'rgba(94, 53, 177, 0.7)',
    'rgba(255, 255, 0, 0.7)',
    'rgba(0, 151, 167, 0.7)',
    'rgba(100, 221, 23, 0.7)',
    'rgba(197, 17, 98, 0.7)',
    'rgba(48, 79, 254, 0.7)'
  ];

  // get pollInfo data to Show it
  // $('.list-voteoptions__link.url').attr('href', 'http://' + window.location.host + '/s/play/' + user.accountName);
  // $('.list-voteoptions__link.url').text('http://' + window.location.host + '/play/' + user.accountName);

  //-- Nice Switch button
  $('input[type="checkbox"].switch').checkbox({
    toggle: true
  });

  //-- Toggleable buttons
  $('.btn--toggle').on('click', function(e){
    e.preventDefault();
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

  /**
   * show or hide Presentation Header
   */
  $.ajax({
    url: apiPath + 'api/v1/users/me',
    type: 'GET',
    contentType: 'application/json',
    headers: {"Authorization": 'bearer ' + localStorage.getItem('token')},
    success: function(response) {
      if (response.id === parseInt(pollInfo.current.userId)) {
        $('.presentation__head').css('display', 'flex');
      }
    },
    error: function(err) {
      if (err.status === 401 && typeof tempToken === 'undefined') {
        $('.presentation__head').remove();
      } else if(typeof tempToken === 'string') {
        $('.presentation__head').css('display', 'flex');
      }
    }
  });

  getResponses();

  function getResponses() {
    $.ajax({
      url: apiPath + 'api/v1/response',
      type: 'GET',
      contentType: 'application/json',
      headers: {"Authorization": 'bearer ' + localStorage.getItem('token')},
      success: function(response) {
        $('.presentation').removeClass('limit-reached approaching-limit');
        if (response.planLimit <= response.responseCount) {
          $('.presentation__head').remove();
          $('.plan-limit-reached').show();
          $('.presentation').addClass('limit-reached');
        }
        if (response.responseCount >=  response.planLimit * 0.75 && response.planLimit !== response.responseCount) {
          $('.presentation').addClass('approaching-limit');
        }
      }
    });
  }

  function stopPollUsingJWT($target) {
    $.ajax({
      url: apiPath + 'api/v1/poll/stop',
      type: 'PUT',
      data: JSON.stringify({pollId: parseInt(pollInfo.current.id)}),
      contentType: 'application/json',
      headers: {"Authorization": 'bearer ' + localStorage.getItem('token')},
      success: function(response) {
        pollInfo.current.isActive = false;
        $target.removeClass('alternatestate');
        $('.active-badge').removeClass('show').hide();
        $('.disabled-badge').removeClass('hide').show();
        // $('.badge-success').removeClass('badge-success').addClass('badge-warn').html('Not Active Poll');
      }
    });
  }

  function stopPollUsingEmbedCode($target) {
    $.ajax({
      url: apiPath + 'api/v1/poll/stopL',
      type: 'PUT',
      data: JSON.stringify({
        pollId: parseInt(pollInfo.current.id),
        hash: tempToken
      }),
      contentType: 'application/json',
      success: function(response) {
        pollInfo.current.isActive = false;
        $target.removeClass('alternatestate');
        $('.active-badge').removeClass('show hide').hide();
        $('.disabled-badge').removeClass('show hide').show();
        // $('.badge-success').removeClass('badge-success').addClass('badge-warn').html('Not Active Poll');
      }
    });
  }

  function stopPoll($target) {
    if(typeof tempToken === 'undefined') {
      return stopPollUsingJWT($target);
    } else {
      return stopPollUsingEmbedCode($target);
    }
  }

  function startPollUsingJWT($target) {
    $.ajax({
      url: apiPath + 'api/v1/poll/activate',
      type: 'PUT',
      data: JSON.stringify({pollId: parseInt(pollInfo.current.id)}),
      contentType: 'application/json',
      headers: {"Authorization": 'bearer ' + localStorage.getItem('token')},
      success: function(response) {
        pollInfo.current.isActive = true;
        $target.addClass('alternatestate');
        $('.active-badge').removeClass('show hide').show();
        $('.disabled-badge').removeClass('show hide').hide();
        //$('.badge-warn').removeClass('badge-warn').addClass('badge-success').html('Active Poll');
      }
    });
  }

  function startPollUsingEmbedCode($target) {
    $.ajax({
      url: apiPath + 'api/v1/poll/activateL',
      type: 'PUT',
      data: JSON.stringify({
        pollId: parseInt(pollInfo.current.id),
        hash: tempToken
      }),
      contentType: 'application/json',
      success: function(response) {
        pollInfo.current.isActive = true;
        $target.addClass('alternatestate');
        $('.active-badge').removeClass('show hide').show();
        $('.disabled-badge').removeClass('show hide').hide();
        //$('.badge-warn').removeClass('badge-warn').addClass('badge-success').html('Active Poll');
      }
    });
  }

  function startPoll($target) {
    if(typeof tempToken === 'undefined') {
      return startPollUsingJWT($target);
    } else {
      return startPollUsingEmbedCode($target);
    }
  }

  function getVotePercentages(fn) {
    $.get(apiPath + 'api/v1/poll/vote/percentages', {
      id: pollInfo.current.id
    }, function(data) {
      typeof fn === 'function' && fn(data);
    });
  }

  function collectRequiredChartData(data) {
    var chartData = [];
    var categories = [];
    var votingData = {};
    var pollOptions = pollInfo.current.poll_questions[0].poll_options;
    var i = 0;
    var j = 0;
    for (var opt in pollOptions) {
      var percentage = {};
      votingData[pollOptions[opt].optionText] = i.toString();
      percentage['name'] = pollOptions[opt].optionText;
      percentage['y'] = data['id' + pollOptions[i].id];
      if (typeof colors[j] === 'undefined') {
        j = 0;
      }
      percentage['color'] = colors[j];
      i++;
      j++;
      categories.push(pollOptions[opt].optionText);
      chartData.push(percentage);
    }
    return [votingData, categories, chartData];
  }

  function createBarChart(votingData, categories, chartData) {
    if (categories.length > 10) {
      $('#presentationchart--line').height((categories.length * 35) + 'px')
    }
    return Highcharts.chart('presentationchart--line', {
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
            return (pollInfo.current.poll_setting.smsEnabled) ? '<span class="badgelabel">Text</span> <span class="badge">' + (+votingData[this.value] + 1) + '</span>' + this.value : this.value ;
          }
        },
        categories: categories,
        // labels: {
          step: 1,
        // }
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
      series: [{
        name: 'PollResults',
        data: chartData
      }]
    });
  }

  function createPieChart(optionData, categories, pieData) {
    return Highcharts.chart('presentationchart--pie', {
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
        text: ''
      },
      credits: {
        enabled: false
      },
      tooltip: {
        // enabled: true,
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
          fontSize: 17,
          width: '450px',
          textOverflow: 'ellipsis',
          overflow: 'hidden'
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
              if (this.y != 0) {
                return parseInt(this.percentage) + '%';
              } else {
                return null;
              }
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
  }
  //-- FullScreen more
  $('.btn-fullscreen').on('click', function(e) {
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
  $(document).on('webkitfullscreenchange mozfullscreenchange fullscreenchange MSFullscreenChange', function() {
    $('body').toggleClass('fullscreen');

  });

  //-- Visual theme change
  $('.switch--theme').on('change', function() {
    $('body').toggleClass('darktheme');
    var chart = $('#presentationchart--line').highcharts();
  });

  //-- Switch between line / pie chart
  var piechartactive = false;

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
        if (!piechartactive) {
          getVotePercentages(function(data) {
            var optionData = collectRequiredChartData(data)[0];
            var categories = collectRequiredChartData(data)[1];
            var pieData = collectRequiredChartData(data)[2];
            var pieChart = createPieChart(optionData, categories, pieData);

            setInterval(function() {
              getVotePercentages(function(data) {
                getResponses();
                var pieData = collectRequiredChartData(data)[2];
                pieChart.series[0].setData(pieData);
              });
            }, 3000);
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
  if ($('.presentationchart--line').length != 0) {
    getVotePercentages(function(data) {
      var votingData = collectRequiredChartData(data)[0];
      var categories = collectRequiredChartData(data)[1];
      var chartData = collectRequiredChartData(data)[2];
      var barChart = createBarChart(votingData, categories, chartData);
      setInterval(function() {
        getVotePercentages(function(data) {
          getResponses();
          var chartData = collectRequiredChartData(data)[2];
          barChart.series[0].setData(chartData);
        });
      }, 3000);
    });
  }

});

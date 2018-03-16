var votingData = {
  "I am absolutely for that": "1",
  "Totally against!": "2",
  "I don't know": "3",
  "I am absolutely for that 2": "4",
  "Totally against! 2": "5"
};

var barseries = [{
  name: 'Pollresults',
  data: [
    { y: 32, color: 'rgba(229, 57, 53, 0.7)' },
    { y: 56, color: 'rgba(30, 136, 229, 0.7)' },
    { y: 12, color: 'rgba(67, 160, 71, 0.7)' },
    { y: 32, color: 'rgba(230, 81, 0, 0.7)' },
    { y: 56, color: 'rgba(94, 53, 177, 0.7)' }
  ]
}];

var barseriesBlue = [{
  name: 'Pollresults',
  data: [
    { y: 32, color: 'rgba(75, 139, 238, .8)' },
    { y: 56, color: 'rgba(75, 139, 238, .8)' },
    { y: 12, color: 'rgba(75, 139, 238, .8)' },
    { y: 32, color: 'rgba(75, 139, 238, .8)' },
    { y: 56, color: 'rgba(75, 139, 238, .8)' }
  ]
}];

var barseriesGold = [{
  name: 'Pollresults',
  data: [
    { y: 32, color: 'rgba(205, 142, 36, .8)' },
    { y: 56, color: 'rgba(205, 142, 36, .8)' },
    { y: 12, color: 'rgba(205, 142, 36, .8)' },
    { y: 32, color: 'rgba(205, 142, 36, .8)' },
    { y: 56, color: 'rgba(205, 142, 36, .8)' }
  ]
}];

//-- Create Line Graph with provided
//-- Color Scheme
function createLine(barseries) {
  var canvas = $('.presentation__chart').width() / 2.6;

  line = Highcharts.chart('presentationchart--line', {
    chart: {
      type: 'bar',
      backgroundColor: "transparent",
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
        useHTML: true,
        formatter: function() {
          return '<span class="badgelabel">Text</span> ' + '<span class="badge">' + votingData[this.value] + '</span>' + this.value;
        }
      },
      categories: ["I am absolutely for that", "Totally against!", "I don't know", "I am absolutely for that 2", "Totally against! 2", "I don't know 2", "I am absolutely for that 3", "Totally against! 3", "I don't know 3", "I am absolutely for that 4"]
    },
    yAxis: {
      min: 0,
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
            fontWeight: 700,
            fontSize: '24px'
          }
        },
        borderWidth: 0,
        /* borderRadius: '4%', */
        groupPadding: 0.02,
        pointPadding: 0,
        maxPointWidth: 60,
        minPointLength: 10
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

  activechart = line;
}
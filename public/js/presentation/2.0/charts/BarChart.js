var votingData = {
  "I am absolutely for that": "1",
  "Totally against!": "2",
  "I don't know": "3",
  "I am absolutely for that 2": "4",
  "Totally against! 2": "5"
};

var columndata = [{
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
}, {
  name: "I am absolutely for that 2",
  y: 32,
  color: 'rgba(230, 81, 0, 0.7)'
}, {
  name: "Totally against! 2",
  y: 56,
  color: 'rgba(94, 53, 177, 0.7)'
}];

var columndataBlue = [{
  name: "I am absolutely for that",
  y: 32,
  color: 'rgba(75, 139, 238, .8)'
}, {
  name: "Totally against!",
  y: 56,
  color: 'rgba(75, 139, 238, .8)'
}, {
  name: "I don't know",
  y: 12,
  color: 'rgba(75, 139, 238, .8)'
}, {
  name: "I am absolutely for that 2",
  y: 32,
  color: 'rgba(75, 139, 238, .8)'
}, {
  name: "Totally against! 2",
  y: 56,
  color: 'rgba(75, 139, 238, .8)'
}];

var columndataGold = [{
  name: "I am absolutely for that",
  y: 32,
  color: 'rgba(205, 142, 36, .8)'
}, {
  name: "Totally against!",
  y: 56,
  color: 'rgba(205, 142, 36, .8)'
}, {
  name: "I don't know",
  y: 12,
  color: 'rgba(205, 142, 36, .8)'
}, {
  name: "I am absolutely for that 2",
  y: 32,
  color: 'rgba(205, 142, 36, .8)'
}, {
  name: "Totally against! 2",
  y: 56,
  color: 'rgba(205, 142, 36, .8)'
}];

//-- Create Bar Graph with provided
//-- Color Scheme
function createColumn(columndata) {

  //-- Create Column Text X items
  $('.column-votes li').remove();

  var votesno = columndata.length;

  for (var i = 0; i < votesno; i++) {
    var itemno = i + 1;
    var legenditem = '<li>Text <span class="badge">' + itemno + '</span></li>';

    $('.column-votes ul').append(legenditem);
  }

  column = Highcharts.chart('presentationchart--column', {
    chart: {
      backgroundColor: null,
      plotBackgroundColor: null,
      plotBorderWidth: null,
      plotShadow: false,
      type: 'column',
      marginBottom: 120,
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
        /* useHTML: true,
        formatter: function () {
          return this.value + '<span class="badgelabel">Text</span> ' + '<span class="badge">' + votingData[this.value] + '</span>';
        } */
      },
      /* categories: ["I am absolutely for that too", "Totally against!", "I don't know", "I am absolutely for that 2", "Totally against! 2", "I don't know 2", "I am absolutely for that 3", "Totally against! 3", "I don't know 3", "I am absolutely for that 4"] */
    },
    yAxis: {
      min: 0,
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
        /* borderRadius: '36px', */
        borderWidth: 0,
      }
    },
    series: [{
      data: columndata,
      dataLabels: {
        enabled: true,
        format: "{y}%",
        useHTML: true,
        style: {
          fontWeight: '500',
          fontSize: '20px'
        }
      }
    }]
  });

  activechart = column;
}
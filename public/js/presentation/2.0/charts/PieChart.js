var piedata = [{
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
  name: "I am absolutely for that",
  y: 32,
  color: 'rgba(230, 81, 0, 0.7)'
}, {
  name: "Totally against!",
  y: 56,
  color: 'rgba(94, 53, 177, 0.7)'
}];

//-- Create Pie with provided
//-- Color Scheme
function createPie(piedata) {
  //-- Create Pie Legend
  $('.pielegend li').remove();

  $(piedata).each(function(index, value) {
    var name = value.name;
    var color = value.color;
    var itemnumber = index + 1;
    var legenditem = '<li><span class="list-pielegend-text">Text <span class="badge">' + itemnumber + '</span></span><span class="colorcircle" style="background-color: ' + color + '"></span>' + name + '</li>';

    $('.list-pielegend').append(legenditem);
  });


  pie = Highcharts.chart('presentationchart--pie', {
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
          useHTML: true,
          style: {
            fontSize: '32px'
          },
          formatter: function() {
            return parseInt(this.percentage) + '%'
          }
        },
        showInLegend: true
      }
    },
    series: [{
      name: 'Brands',
      colorByPoint: true,
      data: piedata
    }]
  });

  activechart = pie;
}
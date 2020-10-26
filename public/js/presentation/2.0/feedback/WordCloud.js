WordCloudView = (function($, d3, WordCloud, SettingsS) {
  'use strict';

  var bestBrowserWidth = 1680;
  var bestBrowserHeight = 1050;
  var bestMinFontSize = 30;
  var bestMaxFontSize = 150;
  var fontSizeGroup = 15;
  var minFontSize = 30;
  var maxFontSize = 150;
  var containerClass = '.presentationchart--wordcloud';
  var fontSizeColors = {
    1: 'rgb(245, 163, 122)',
    2: 'rgb(136, 197, 48)',
    3: 'rgb(248, 236, 152)',
    4: 'rgb(209, 110, 246)',
    5: 'rgb(211, 65, 74)',
    6: 'rgb(245, 99, 106)',
    7: 'rgb(8, 141, 165)',
    8: 'rgb(0, 0, 128)'
  };
  var themeColors = {
    greentheme: 'rgb(0,217,163)',
    goldtheme: 'rgb(205,142,36)',
    bluetheme: 'rgb(75,139,238)',
    bwtheme: 'rgb(0,0,0)'
  };
  var layout = {};
  var feedbackList = {};
  var numFeedback = 0;
  var options = {
    list: [],
    fontFamily: 'Rubik, "Helvetica Neue Light", "Helvetica Neue", Helvetica, Arial, "Lucida Grande", sans-serif',
    color: function(d) {
      const theme = SettingsS.get('wordCloudTheme');
      if (!theme) {
        return fontSizeColors[Math.ceil(d.size / fontSizeGroup - minFontSize / fontSizeGroup)];
      } else {
        return themeColors[theme];
      }
    },
    minSize: minFontSize,
    padding: 7,
    spiral: "rectangular",
    rotate: 0,
    width: 1,
    height: 1
  };

  function calculateMaxMinFonts() {
    minFontSize = Math.min(Math.ceil(window.innerWidth * bestMinFontSize / bestBrowserWidth),
      Math.ceil(window.innerHeight * bestMinFontSize / bestBrowserHeight));
    maxFontSize = Math.min(Math.floor(window.innerWidth * bestMaxFontSize / bestBrowserWidth),
      Math.floor(window.innerHeight * bestMaxFontSize / bestBrowserHeight));
  }

  function calibrateToWindowSize(width, height) {
    options.width = $(containerClass).width();
    options.height = $(containerClass).height();
  }

  function generateFeedbackList(feedback, fullSet) {
    var i;
    var text;
    var maxOccurences = Math.max();
    var minOccurences = Math.min();

    options.list = [];
    if (fullSet) {
      feedbackList = {};
      numFeedback = 0;
    }

    for (var id in feedback) {
      if (!feedback.hasOwnProperty(id)) continue;
      if (fullSet) {
        feedback[id] = feedback[id].toLowerCase().trim();
      } else if (feedback[id].action === 'add') {
        feedback[id] = feedback[id].message.toLowerCase().trim();
      } else {
        continue;
      }

      if (!feedbackList[feedback[id]]) {
        feedbackList[feedback[id]] = 0;
        numFeedback++;
      }
      feedbackList[feedback[id]]++;
    }

    for (text in feedbackList) {
      if (feedbackList[text] < minOccurences) {
        minOccurences = feedbackList[text];
      }
      if (feedbackList[text] > maxOccurences) {
        maxOccurences = feedbackList[text];
      }
    }

    if (minOccurences === maxOccurences) {
      for (text in feedbackList) {
        const fontSize = window.innerWidth < 550 || window.innerHeight < 550 ? 30 : 60;
        options.list.push({
          text: text,
          size: fontSize
        });
      }
    } else {
      for (text in feedbackList) {
        if (feedbackList[text] - minOccurences > 0) {
          options.list.push({
            text: text,
            size: minFontSize + ((feedbackList[text] - minOccurences) * (maxFontSize - minFontSize) / (maxOccurences - minOccurences))
          });
        } else {
          options.list.push({
            text: text,
            size: minFontSize + 1
          });
        }
      }
    }
  }

  function draw(words) {
    d3
    .select(containerClass).append("svg")
    .attr("width", layout.size()[0])
    .attr("height", layout.size()[1])
    .append("g")
    .attr("transform", "translate(" + layout.size()[0] / 2 + "," + layout.size()[1] / 2 + ")")
    .selectAll("text")
    .data(words)
    .enter().append("text")
    .style("font-size", function(d) { return d.size + "px"; })
    .style("font-family", options.fontFamily)
    .style("fill", function(d) { return options.color(d); })
    .attr("text-anchor", "middle")
    .attr("transform", function(d) {
      return "translate(" + [d.x, d.y] + ")rotate(" + d.rotate + ")";
    })
    .text(function(d) { return d.text; });
  }

  function create() {
    layout = WordCloud()
    .size([options.width, options.height])
    .words(options.list)
    .spiral(options.spiral)
    .padding(options.padding)
    .rotate(options.rotate)
    .fontSize(function(d) { return d.size; })
    .on("end", draw);
    layout.start();
  }

  function initialize(feedback, properties) {
    calculateMaxMinFonts();
    tearDown();
    calibrateToWindowSize();
    generateFeedbackList(feedback, properties.reset);
    create();
  }

  function tearDown() {
    $(containerClass).empty();
  }

  return {
    init: initialize,
    clear: tearDown,
  };
})(jQuery, d3, d3.layout.cloud, PageSettingsStore);

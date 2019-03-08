WordCloudView = (function($, d3, WordCloud) {
  'use strict';

  var weightFactor = 1;
  var fontGroupSize = 15;
  var gridSize = 20;
  var minFontSize = 30;
  var maxFontSize = 120;
  var containerClass = '.presentationchart--wordcloud';
  var weightStyles = {
    1: {
      color: 'rgb(245, 163, 122)',
      class: 'c1'
    },
    2: {
      color: 'rgb(136, 197, 48)',
      class: 'c2'
    },
    3: {
      color: 'rgb(248, 236, 152)',
      class: 'c3'
    },
    4: {
      color: 'rgb(209, 110, 246)',
      class: 'c4'
    },
    5: {
      color: 'rgb(211, 65, 74)',
      class: 'c5'
    },
    6: {
      color: 'rgb(245, 99, 106)',
      class: 'c6'
    },
  };
  var layout = {};
  var feedbackList = {};
  var numFeedback = 0;
  var options = {
    list: [],
    fontFamily: 'Rubik, "Helvetica Neue Light", "Helvetica Neue", Helvetica, Arial, "Lucida Grande", sans-serif',
    color: function(word, weight) {
      return weightStyles[Math.ceil(weight / fontGroupSize - minFontSize / fontGroupSize)].color;
    },
    classes: function(word, weight) {
      return weightStyles[Math.ceil(weight / fontGroupSize - minFontSize / fontGroupSize)].class;
    },
    weightFactor: weightFactor,
    gridSize: gridSize,
    minSize: minFontSize,
    abortThreshold: 5000,
    drawOutOfBound: true,
    minRotation: 0,
    maxRotation: 0,
  };

  function calibrateToWindowSize(width, height) {
    // TODO: Re-calc grid and weight factor based on screen resolution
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
        options.list.push({
          text: text,
          size: 75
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
    .style("font-family", "Impact")
    .attr("text-anchor", "middle")
    .attr("transform", function(d) {
      return "translate(" + [d.x, d.y] + ")rotate(" + d.rotate + ")";
    })
    .text(function(d) { return d.text; });
  }

  function create(props) {
    layout = WordCloud()
    .size([props.width, props.height])
    .words(options.list)
    .padding(5)
    .rotate(function() { return ~~(Math.random() * 2) * 90; })
    .font("Impact")
    .fontSize(function(d) { return d.size; })
    .on("end", draw);
    layout.start();
  }

  function initialize(feedback, properties) {
    calibrateToWindowSize(properties.width, properties.height);
    generateFeedbackList(feedback, properties.reset);
    create(properties);
  }

  function tearDown() {
    $(containerClass).empty();
  }

  return {
    init: initialize,
    clear: tearDown,
  };
})(jQuery, d3, d3.layout.cloud);

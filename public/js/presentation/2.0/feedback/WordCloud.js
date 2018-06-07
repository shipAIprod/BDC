WordCloudView = (function() {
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
    minRotation: -30,
    maxRotation: 30,
    rotationSteps: 6,
    shuffle: true,
    rotateRatio: 0.25,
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
    if(fullSet) {
      feedbackList = {};
      numFeedback = 0;
    }

    for(var id in feedback) {
      if(!feedback.hasOwnProperty(id)) continue;
      if(fullSet) {
        feedback[id] = feedback[id].toLowerCase().trim();
      } else if(feedback[id].action === 'add') {
        feedback[id] = feedback[id].message.toLowerCase().trim();
      } else {
        continue;
      }

      if (!feedbackList[feedback[id]]) {
        feedbackList[feedback[id]] = 0;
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
      ++numFeedback;
    }

    if (minOccurences === maxOccurences) {
      for (text in feedbackList) {
        options.list.push([text, 75]);
      }
    } else {
      for (text in feedbackList) {
        if (feedbackList[text] - minOccurences > 0) {
          options.list.push([text, minFontSize + ((feedbackList[text] - minOccurences) * (maxFontSize - minFontSize) / (maxOccurences - minOccurences))]);
        } else {
          options.list.push([text, minFontSize + 1]);
        }
      }
    }
    for(i = 0; i < options.list.length; ++i) {
      options.list[i][1] -= (10 * Math.floor(numFeedback/10));
    }
  }

  function initialize(feedback, properties) {
    calibrateToWindowSize(properties.width, properties.height);
    generateFeedbackList(feedback, properties.reset);
    WordCloud([$(containerClass)[0]], options);
  }

  function tearDown() {
    $(containerClass).empty();
  }

  return {
    init: initialize,
    clear: tearDown,
  };
})();

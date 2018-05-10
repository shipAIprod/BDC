WordCloudView = (function() {
  'use strict';

// 30 -> 120 : 2 -> 8
  var weightFactor = 3;
  var gridSize = 25;
  var minFontSize = 31;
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
  var options = {
    list: [],
    fontFamily: 'Rubik, "Helvetica Neue Light", "Helvetica Neue", Helvetica, Arial, "Lucida Grande", sans-serif',
    color: function(word, weight) {
      return weightStyles[Math.ceil(weight/weightFactor - (minFontSize - 1)/weightFactor)].color;
    },
    classes: function(word, weight) {
      return weightStyles[Math.ceil(weight/weightFactor - (minFontSize - 1)/weightFactor)].class;
    },
    weightFactor: weightFactor,
    gridSize: gridSize,
    minSize: minFontSize,
    abortThreshold: 5000,
    minRotation: 0,
    maxRotation: 0
  };

  function calibrateToWindowSize(width, height) {
    // TODO: Re-calc grid and weight factor based on screen resolution
  }

  function getFontSize() {
    //
  }

  function generateFeedbackList(feedback) {
    var feedbackList = {};
    var i;
    var maxOccurences = Math.min();
    var minOccurences = Math.max();
    /*
      1280 x 800
      font-size range shifts based on screen resolution
      If all words the same: 75px
      min -> max : 31 -> 120
      31 - (120 - 31 / max - min) * min = b
    */
    for(i = 0; i < feedback.length; ++i) {
      feedback[i] = feedback[i].toLowerCase().trim();
      if(!feedbackList[feedback[i]]) {
        feedbackList[feedback[i]] = 0;
      }
      feedbackList[feedback[i]]++;
    }

    if(!options.list.length) {
      for(var text in feedbackList) {
        options.list.push([text, feedbackList[text]]);
      }
    } else {
      for(i = 0; i < options.list.length; ++i) {
        if(feedbackList[options.list[i][0]]) {
          options.list[i][1] += feedbackList[options.list[i][0]];
        }
      }
    }
  }

  function initialize(feedback, properties) {
    calibrateToWindowSize(properties.width, properties.height);
    if(properties.reset) {
      options.list = [];
    }
    generateFeedbackList(feedback);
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

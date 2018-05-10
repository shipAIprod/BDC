WordCloudView = (function() {
  'use strict';

  var weightFactor = 3;
  var gridSize = 25;
  var containerClass = '.presentationchart--wordcloud';
  var options = {
    list: [],
    fontFamily: 'Rubik, "Helvetica Neue Light", "Helvetica Neue", Helvetica, Arial, "Lucida Grande", sans-serif',
    color: function(word, weight) {
      var realColor;

      if (weight > 0 && weight < 5) {
        realColor = 'rgb(245, 163, 122)';
      }
      if (weight > 4 && weight < 10) {
        realColor = 'rgb(136, 197, 48)';
      }
      if (weight > 9 && weight < 15) {
        realColor = 'rgb(248, 236, 152)';
      }
      if (weight > 14 && weight < 20) {
        realColor = 'rgb(209, 110, 246)';
      }
      if (weight > 19 && weight < 25) {
        realColor = 'rgb(211, 65, 74)';
      }
      if (weight > 24) {
        realColor = 'rgb(245, 99, 106)';
      }

      return realColor;
    },
    classes: function(word, weight) {
      var colorClass;

      if (weight > 0 && weight < 5) {
        colorClass = "c1";
      }
      if (weight > 4 && weight < 10) {
        colorClass = "c2";
      }
      if (weight > 9 && weight < 15) {
        colorClass = "c3";
      }
      if (weight > 14 && weight < 20) {
        colorClass = "c4";
      }
      if (weight > 19 && weight < 25) {
        colorClass = "c5";
      }
      if (weight > 24) {
        colorClass = "c6";
      }

      return colorClass;
    },
    weightFactor: weightFactor,
    gridSize: gridSize,
    minRotation: 0,
    maxRotation: 0
  };

  function calibrateToWindowSize(width, height) {
    // TODO: Re-calc grid and weight factor based on screen resolution
  }

  function generateFeedbackList(feedback) {
    var feedbackList = {};
    var i;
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

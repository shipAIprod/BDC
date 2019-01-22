var loadTest = (function() {
  var testParams = {
    requestEndpoint: '',
    rateOfIncrease: 0,
    rateOfDecrease: 0,
    plateauPeriod: 0,
    peakRequests: 0,
  };
  var envParams = {
    prod: {
      accountName: 'enttest',
      pollId: 1553,
      optionIds: [3886, 3887, 3888],
      domain: 'vote'
    },
    staging: {
      accountName: 'excitem',
      pollId: 1463,
      optionIds: [3662, 3663, 3671, 3672, 3673],
      domain: 'voteqa'
    },
    local: {
      accountName: 'a12321',
      pollId: 632,
      optionIds: [1480, 1481, 1482],
      domain: 'votel'
    },
  };
  var supportedEvents = [
    {
      name: 'results',
      callback: onResults
    }, {
      name: 'feedback',
      callback: onFeedback
    }
  ];
  var env = '';

  function onResults(data) {
    var votes = 0;
    for (var optionId in data.response.set) {
      votes += data.response.set[optionId];
    }
    updateRequestsReceived(votes);
  }

  function onFeedback(data) {
    updateRequestsReceived(data.response.set.length);
  }

  function uuidv4() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      var r = Math.random() * 16 | 0,
        v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  function createClient() {
    var pollEventsManager = new EventManager('poll');
    if (!pollEventsManager) return;
    var filters = [];
    filters.push(envParams[env].accountName);
    filters.push(envParams[env].pollId);
    pollEventsManager.addFilters(filters);
    pollEventsManager.listen(supportedEvents);
  }

  function sendRequest() {
    var optionId = envParams[env].optionIds[Math.floor(Math.random() * envParams[env].optionIds.length)];
    $.post('https://' + envParams[env].domain + '.excitem.com/api/' + testParams.requestEndpoint, {
      pollId: envParams[env].pollId,
      id: optionId,
      userCookie: uuidv4(),
      voterId:  uuidv4(),
      accountName: envParams[env].accountName,
      message: uuidv4(),
    });
  }

  function updateRequestsReceived(numRequests) {
    $('#requestsReceived').val(parseInt($('#requestsReceived').val()) + numRequests);
  }

  function updateRequestsSent(numRequests) {
    $('#requestsSent').val(parseInt($('#requestsSent').val()) + numRequests);
  }

  function runTest() {
    createClient();
    var prevNumRequests = testParams.rateOfIncrease;
    var timeAtPeak = 0;

    var getNextStep = function() {
      var stepSize = prevNumRequests;
      if(!timeAtPeak && prevNumRequests < testParams.peakRequests) {
        // Rate of increase
        stepSize += testParams.rateOfIncrease;
      } else if(!timeAtPeak) {
        // Start of plateau period
        timeAtPeak = (new Date).getTime();
      } else if( ((new Date).getTime() - timeAtPeak) > testParams.plateauPeriod) {
        // Rate of decrease
        stepSize -= testParams.rateOfDecrease;
      }
      return stepSize;
    };

    var testHandle = setInterval(function() {
      var numRequests = getNextStep();
      console.log('numRequests', numRequests, Math.floor(numRequests));
      if (numRequests <= 0) {
        return clearInterval(testHandle);
      }
      for (var j = 0; j < Math.floor(numRequests); ++j) {
        sendRequest();
      }
      updateRequestsSent(numRequests);
      prevNumRequests = numRequests;
    }, 1000);
  }

  function setTestParams(inputs) {
    for (var prop in inputs) {
      if (typeof testParams[prop] === 'undefined') continue;
      testParams[prop] = prop === 'requestEndpoint' ? inputs[prop] : +inputs[prop];
    }
  }

  function validateTestParams() {
    var ready = true;
    for (var prop in testParams) {
      if (!testParams[prop] ||
          (prop !== 'requestEndpoint' && typeof testParams[prop] !== 'number')) {
        alert('The inputs provided must be positive integers');
        ready = false;
        break;
      }
    }
    if (!env) {
      ready = false;
    }
    return ready;
  }

  function startTest(inputs) {
    setTestParams(inputs);
    if (!validateTestParams()) return;
    console.log('test', testParams);
    runTest();
  }

  function setEnvironment(host) {
    if (host.indexOf('localhost') !== -1) {
      env = 'local';
    } else if (host.indexOf('pollqa.') !== -1 || host.indexOf('pq.') !== -1) {
      env = 'staging';
    } else if (host.indexOf('poll.') !== -1 || host.indexOf('p.') !== -1) {
      env = 'prod';
    } else {
      return false;
    }
    return true;
  }

  function getEnvironment() {
    return env;
  }

  return {
    start: startTest,
    setEnv: setEnvironment,
    getEnv: getEnvironment,
  };
})();

var UIControls = (function($) {
  var testing = false;

  function initialize() {
    var host = window.location.host;
    if (!loadTest.setEnv(host)) {
      alert('Unknown domain, load test will not function');
    } else {
      $('#environment').val(loadTest.getEnv());
    }
    setupListeners();
  }

  function collectInputs() {
    var inputs = {};
    $('.inputs input, .inputs select').each(function() {
      inputs[$(this)[0].id] = $(this).val();
    });

    return inputs;
  }

  function setupListeners() {
    $('#startLoadTest').click(function() {
      if (testing) {
        return alert('Already started run, refresh to start new');
      }

      if (loadTest.start(collectInputs())) {
        testing = true;
      }
      $(this).hide();
    });
  }

  return {
    init: initialize
  };
})(jQuery);

$(document).ready(function() {
  UIControls.init();
});

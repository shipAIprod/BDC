var accountNames = ['excitem', 'enttest', 'a12321'];
var pollIds = {
  'a12321': [632],
  'excitem': [1463],
  'enttest': [1553],
};
var optionIds = {
  632: [1480, 1481, 1482],
  1463: [3662, 3663, 3671, 3672, 3673],
  1553: [3886, 3887, 3888],
};
var votingDomains = ['votel', 'voteqa', 'vote'];

var votePeriod;
var numVotesPerPeriod;
var numClients;
var testLength;
var managers = [];
var testing = false;
var siHandle = null;

var selectedAccountName = accountNames[+getParameterByName('a')];
var votingDomain = votingDomains[+getParameterByName('a')];

var supportedEvents = [
  {
    name: 'newActive',
    callback: function(data) {
      //console.log('onNewActivePoll', data);
      $('#messagesReceived').val(parseInt($('#messagesReceived').val()) + 1);
    }
  }, {
    name: 'change',
    callback: function(data) {
      //console.log('onChangePoll', data);
      $('#messagesReceived').val(parseInt($('#messagesReceived').val()) + 1);
    }
  }, {
    name: 'results',
    callback: function(data) {
      //console.log('onResults', data);
      var votes = 0;
      for(var optionId in data.response.set) {
        votes += data.response.set[optionId];
      }
      $('#messagesReceived').val(parseInt($('#messagesReceived').val()) + votes);
    }
  }, {
    name: 'feedback',
    callback: function(data) {
      console.log('onFeedback');
      var feedbackCount = data.response.set.length;
      $('#messagesReceived').val(parseInt($('#messagesReceived').val()) + feedbackCount);
    }
  }
];

function createClient() {
  var pollEventsManager = new EventManager('poll');
  if(!pollEventsManager) return;
  var filters = [];
  filters.push(selectedAccountName);
  filters.push(pollIds[filters[0]][Math.floor(Math.random() * pollIds[filters[0]].length)]);
  pollEventsManager.addFilters(filters);
  pollEventsManager.listen(supportedEvents);
  managers.push(pollEventsManager);
}

function sendVote() {
  var pollId = pollIds[selectedAccountName][Math.floor(Math.random() * pollIds[selectedAccountName].length)];
  var optionId = optionIds[pollId][Math.floor(Math.random() * optionIds[pollId].length)];
  $.post('https://' + votingDomain + '.excitem.com/api/receiveWebVote', {
    pollId: pollId,
    id: optionId,
    userCookie: uuidv4(),
    accountName: selectedAccountName
  });
}

function loadTest() {
  for(var i = 0; i < numClients; ++i) {
    createClient();
  }
  if(!numVotesPerPeriod) return;
  siHandle = setInterval(function() {
    for(var j = 0; j < numVotesPerPeriod; ++j) {
      sendVote();
    }
    $('#messagesSent').val(parseInt($('#messagesSent').val()) + numVotesPerPeriod);
    testLength -= votePeriod;
    if(testLength <= 0) {
      clearInterval(siHandle);
    }
  }, votePeriod);
}

function uuidv4() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

$(document).ready(function() {
  $('button').click(function() {
    if(testing || !selectedAccountName) {
      alert('Already started run, refresh to start new');
    }
    numClients = +$('#numCxns').val();
    testLength = +$('#time').val();
    numVotesPerPeriod = +$('#votesPerPeriod').val();
    votePeriod = +$('#votePeriod').val();
    loadTest();
  });
});
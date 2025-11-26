import fuzzyMatching from 'fuzzy-matching';

// Look for full / partial textual matches
function getDirectOptionTextMatches(poll, text) {
  text = text.trim().toLowerCase();
  const partialStringSeparator = [',', ' ', '.', ':', ';', '-'];
  // First look for a full text match (to differentiate between '1' and '11')
  let matches = poll.options.filter(function (option, index) {
    return option.text.trim().toLowerCase() === text;
  });
  if (matches.length) {
    return [matches, 'full'];
  }
  // Then a partial match (must be at the beginning of a string, otherwise this goes to fuzzy match or feedback)
  return [
    poll.options.filter(function (option, index) {
      return (
        text.indexOf(option.text.trim().toLowerCase()) === 0 &&
        partialStringSeparator.indexOf(text.substr(option.text.trim().toLowerCase().length, 1)) !==
          -1
      );
    }),
    'partial',
  ];
}

// Look for fuzzy textual matches
function getFuzzyOptionTextMatches(poll, text) {
  text = text.trim();
  let fm = new fuzzyMatching();
  let matchResult = {};

  poll.options.forEach(function (option) {
    fm.add(option.text.trim());
  });

  matchResult = fm.get(text);
  if (matchResult.distance > 0.7) {
    return getDirectOptionTextMatches(poll, matchResult.value)[0];
  } else {
    return [];
  }
}

// Look for an integer index match
function getOptionIndexMatch(poll, text) {
  if (
    String(Math.floor(Number(text))) !== text ||
    Number(text) <= 0 ||
    Number(text) > poll.options.length
  )
    return [];
  return [poll.options[Number(text) - 1]];
}

function isFeedback(text) {
  return text.trim().length > 1;
}

function getForTextInput(poll, { To, From, Body }) {
  console.log('🚀 ~ getForTextInput ~ poll:', poll);
  let pollOptionIds = [];
  const dateTime = new Date();
  let response = {
    pollId: (poll && poll.pollId) || -1,
    voterId: From,
    accountId: To,
    accountIdType: 'phoneNumber',
    optionId: null,
    type: null,
    source: 'SMS',
    feedback: Body,
    dateTime: dateTime.toUTCString(),
  };
  let directMatchType = '';

  // Basic checks
  if (
    typeof poll !== 'object' ||
    typeof poll.options !== 'object' ||
    typeof Body !== 'string' ||
    !Body.trim().length
  ) {
    return response;
  }

  // Integer match
  pollOptionIds = getOptionIndexMatch(poll, Body);
  console.log('Integer match results: ' + JSON.stringify(pollOptionIds));
  if (!pollOptionIds.length) {
    // Direct text match
    [pollOptionIds, directMatchType] = getDirectOptionTextMatches(poll, Body);
    console.log('Text match results: ' + JSON.stringify(pollOptionIds));
    if (!pollOptionIds.length) {
      // Fuzzy text match
      pollOptionIds = getFuzzyOptionTextMatches(poll, Body);
      console.log('Fuzzy match results: ' + JSON.stringify(pollOptionIds));
      if (!pollOptionIds.length) {
        // Feedback qualifier
        if (isFeedback(Body)) {
          console.log('Feedback match positive');
          response.type = ['Feedback'];
        }
      }
    }
  }

  if (pollOptionIds.length) {
    console.log('Found option match(es): ' + JSON.stringify(pollOptionIds));
    if (directMatchType === 'partial' && isFeedback(Body)) {
      response.type = ['Vote', 'Feedback'];
    } else {
      response.type = ['Vote'];
    }
    response.optionId = pollOptionIds[0].id; // TODO: Generalize
  }

  console.log('Final response: ' + JSON.stringify(response));
  return response;
}

function getForCallInput(poll, { To, From, Digits }) {
  let pollOptionIds = [];
  let response = {
    pollId: (poll && poll.pollId) || -1,
    voterId: From,
    accountId: To,
    accountIdType: 'phoneNumber',
    optionId: null,
    type: null,
    source: 'SMS',
    feedback: Digits,
  };
  let directMatchType = '';

  // Basic checks
  if (
    typeof poll !== 'object' ||
    typeof poll.options !== 'object' ||
    typeof Digits !== 'string' ||
    !Digits.trim().length
  ) {
    return response;
  }

  // Integer match
  pollOptionIds = getOptionIndexMatch(poll, Digits);
  console.log('Integer match results: ' + JSON.stringify(pollOptionIds));

  if (pollOptionIds.length) {
    console.log('Found option match(es): ' + JSON.stringify(pollOptionIds));
    response.type = ['Vote'];
    response.optionId = pollOptionIds[0].id; // TODO: Generalize
  }

  console.log('Final response: ' + JSON.stringify(response));
  return response;
}

export { getForTextInput, getForCallInput };

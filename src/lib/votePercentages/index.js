export const sumVoteCount = (options) => {
  let sum = 0;
  for (const key in options) {
    if (options.hasOwnProperty(key) && !isNaN(parseInt(options[key]))) {
      sum += options[key];
    }
  }
  return sum;
};

export const collectAnswers = (data) => {
  const answers = {};
  if (data && data.Overall) {
    for (const key in data.Overall) {
      if (!data.Overall.hasOwnProperty(key)) continue;
      answers[key] = data.Overall[key];
    }
  }
  return answers;
};

export const getPercentList = (answers) => {
  let actualPercentages = {},
    runningTotal = 0,
    previousValue = 0,
    sum = sumVoteCount(answers);

  if (sum === 0) {
    return answers;
  }

  // Get percentages
  for (const key in answers) {
    if (answers.hasOwnProperty(key)) {
      actualPercentages[key] = 100 * answers[key] / sum;
    }
  }

  // Collect running totals and round
  for (const key in actualPercentages) {
    if (actualPercentages.hasOwnProperty(key)) {
      runningTotal += actualPercentages[key];
      actualPercentages[key] = Math.round(runningTotal);
    }
  }

  // Finally, take difference between adjacent running totals to ensure a total of 100
  for (const key in actualPercentages) {
    if (actualPercentages.hasOwnProperty(key)) {
      runningTotal = actualPercentages[key];
      actualPercentages[key] -= previousValue;
      previousValue = runningTotal;
    }
  }

  return actualPercentages;
};

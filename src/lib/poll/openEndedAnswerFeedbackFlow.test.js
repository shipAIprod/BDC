/* global describe, it */
import { expect } from '../../../test/setup';

function shouldPauseForAnswerFeedback({
  pollGroupModeActive = true,
  pollType = 'qa',
  WEBAnswerFeedbackEnabled = false
} = {}) {
  return pollGroupModeActive
    && pollType === 'qa'
    && WEBAnswerFeedbackEnabled;
}

function getPollGroupAction({ hasNextPoll, pauseForAnswerFeedback, force = false }) {
  if (pauseForAnswerFeedback && !force) return 'waitForNextButton';
  return hasNextPoll ? 'nextPoll' : 'finish';
}

function shouldShowNextButton({
  pollGroupModeActive = true,
  pollType = 'qa',
  WEBAnswerFeedbackEnabled = false,
  votingComplete = false,
  WEBCanSkip = false,
  isTimerEnded = false
} = {}) {
  if (!pollGroupModeActive) return false;
  if (pollType === 'qa' && WEBAnswerFeedbackEnabled) {
    return votingComplete;
  }
  return votingComplete || WEBCanSkip || isTimerEnded;
}

describe('Open Ended Answer Feedback Flow', () => {
  it('does not show Next before submit for OE with answer feedback enabled', () => {
    expect(shouldShowNextButton({
      pollType: 'qa',
      WEBAnswerFeedbackEnabled: true,
      votingComplete: false,
      WEBCanSkip: true
    })).to.equal(false);
  });

  it('shows Next after submit for OE with answer feedback enabled', () => {
    expect(shouldShowNextButton({
      pollType: 'qa',
      WEBAnswerFeedbackEnabled: true,
      votingComplete: true
    })).to.equal(true);
  });

  it('waits for Next when answer feedback is enabled and another question exists', () => {
    const pauseForAnswerFeedback = shouldPauseForAnswerFeedback({
      WEBAnswerFeedbackEnabled: true
    });

    expect(getPollGroupAction({ hasNextPoll: true, pauseForAnswerFeedback }))
      .to.equal('waitForNextButton');
  });

  it('allows Next button navigation after answer feedback is shown', () => {
    const pauseForAnswerFeedback = shouldPauseForAnswerFeedback({
      WEBAnswerFeedbackEnabled: true
    });

    expect(getPollGroupAction({ hasNextPoll: true, pauseForAnswerFeedback, force: true }))
      .to.equal('nextPoll');
  });

  it('waits for Finish when answer feedback is enabled on the last question', () => {
    const pauseForAnswerFeedback = shouldPauseForAnswerFeedback({
      WEBAnswerFeedbackEnabled: true
    });

    expect(getPollGroupAction({ hasNextPoll: false, pauseForAnswerFeedback }))
      .to.equal('waitForNextButton');
  });

  it('auto-advances when answer feedback is disabled and another question exists', () => {
    const pauseForAnswerFeedback = shouldPauseForAnswerFeedback({
      WEBAnswerFeedbackEnabled: false
    });

    expect(getPollGroupAction({ hasNextPoll: true, pauseForAnswerFeedback }))
      .to.equal('nextPoll');
  });

  it('auto-finishes when answer feedback is disabled on the last question', () => {
    const pauseForAnswerFeedback = shouldPauseForAnswerFeedback({
      WEBAnswerFeedbackEnabled: false
    });

    expect(getPollGroupAction({ hasNextPoll: false, pauseForAnswerFeedback }))
      .to.equal('finish');
  });

  it('does not pause non-open-ended polls', () => {
    expect(shouldPauseForAnswerFeedback({
      pollType: 'wordCloud',
      WEBAnswerFeedbackEnabled: true
    })).to.equal(false);
  });
});

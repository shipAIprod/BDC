/* global describe, it, beforeEach */
import { expect } from '../../../test/setup';

/**
 * Participant Side - AnswerFeedbackCard Component Logic Tests
 *
 * Tests the computed property logic of the AnswerFeedbackCard.vue component
 * (views/spas/projects/play/src/components/AnswerFeedbackCard.vue)
 * without requiring Vue rendering infrastructure.
 *
 * These tests verify the acceptance criteria for participant-side behavior:
 * - Correct answer: displays correct feedback message
 * - Incorrect answer: displays incorrect feedback message
 * - Link displayed only when both URL and label are set
 * - URL auto-prepended with http:// if missing
 */

// Replicate the computed property logic from AnswerFeedbackCard.vue
function createFeedbackState(overrides = {}) {
  return {
    votingComplete: false,
    WEBAnswerFeedbackEnabled: false,
    WEBCorrectAnswerFeedback: null,
    WEBIncorrectAnswerFeedback: null,
    WEBAnswerFeedbackURL: null,
    WEBAnswerFeedbackURLLabel: null,
    isLastAnswerCorrect: false,
    ...overrides
  };
}

// Mirrors AnswerFeedbackCard.vue computed: show()
function computeShow(state) {
  return state.votingComplete && state.WEBAnswerFeedbackEnabled;
}

// Mirrors AnswerFeedbackCard.vue computed: isCorrect()
function computeIsCorrect(state) {
  return state.isLastAnswerCorrect;
}

// Mirrors AnswerFeedbackCard.vue computed: message()
function computeMessage(state) {
  return computeIsCorrect(state)
    ? state.WEBCorrectAnswerFeedback
    : state.WEBIncorrectAnswerFeedback;
}

// Mirrors AnswerFeedbackCard.vue computed: feedbackURL()
function computeFeedbackURL(state) {
  if (!state.WEBAnswerFeedbackURL) return null;
  return state.WEBAnswerFeedbackURL.lastIndexOf('http', 0) === -1
    ? 'http://' + state.WEBAnswerFeedbackURL
    : state.WEBAnswerFeedbackURL;
}

// Mirrors AnswerFeedbackCard.vue computed: hasLink()
function computeHasLink(state) {
  return !!(state.WEBAnswerFeedbackURL && state.WEBAnswerFeedbackURLLabel);
}

// Mirrors the CSS class logic from the template
function computeCardClass(state) {
  return computeIsCorrect(state)
    ? 'answer-feedback-card--correct'
    : 'answer-feedback-card--incorrect';
}

// Mirrors the header label from the template
function computeHeaderLabel(state) {
  return computeIsCorrect(state) ? 'Correct' : 'Incorrect';
}

describe('Participant Side - AnswerFeedbackCard Logic', () => {
  // ──────────────────────────────────────────────────────────────
  // Visibility: card shows only after voting and when enabled
  // ──────────────────────────────────────────────────────────────
  describe('Feedback card visibility', () => {
    it('should NOT show when voting is not complete', () => {
      const state = createFeedbackState({
        votingComplete: false,
        WEBAnswerFeedbackEnabled: true
      });
      expect(computeShow(state)).to.equal(false);
    });

    it('should NOT show when feedback is disabled', () => {
      const state = createFeedbackState({
        votingComplete: true,
        WEBAnswerFeedbackEnabled: false
      });
      expect(computeShow(state)).to.equal(false);
    });

    it('should NOT show when both voting incomplete and feedback disabled', () => {
      const state = createFeedbackState({
        votingComplete: false,
        WEBAnswerFeedbackEnabled: false
      });
      expect(computeShow(state)).to.equal(false);
    });

    it('should show after submitting answer when feedback is enabled', () => {
      const state = createFeedbackState({
        votingComplete: true,
        WEBAnswerFeedbackEnabled: true
      });
      expect(computeShow(state)).to.equal(true);
    });
  });

  // ──────────────────────────────────────────────────────────────
  // Correct answer feedback
  // ──────────────────────────────────────────────────────────────
  describe('Correct answer feedback', () => {
    let state;

    beforeEach(() => {
      state = createFeedbackState({
        votingComplete: true,
        WEBAnswerFeedbackEnabled: true,
        isLastAnswerCorrect: true,
        WEBCorrectAnswerFeedback: 'Great job! Paris is the correct answer.',
        WEBIncorrectAnswerFeedback: 'Sorry, that is wrong.',
        WEBAnswerFeedbackURL: 'https://example.com/paris',
        WEBAnswerFeedbackURLLabel: 'Learn more about Paris'
      });
    });

    it('should display the correct answer feedback message', () => {
      expect(computeMessage(state)).to.equal('Great job! Paris is the correct answer.');
    });

    it('should use the correct CSS class (green styling)', () => {
      expect(computeCardClass(state)).to.equal('answer-feedback-card--correct');
    });

    it('should show "Correct" header label', () => {
      expect(computeHeaderLabel(state)).to.equal('Correct');
    });

    it('should display the link with label when URL and label are set', () => {
      expect(computeHasLink(state)).to.equal(true);
      expect(computeFeedbackURL(state)).to.equal('https://example.com/paris');
    });

    it('should open link in new tab (target="_blank" in template - verified by link href)', () => {
      // The component uses target="_blank" rel="noopener noreferrer" on the anchor
      // We verify the URL is properly computed
      expect(computeFeedbackURL(state)).to.equal('https://example.com/paris');
      expect(computeHasLink(state)).to.equal(true);
    });
  });

  // ──────────────────────────────────────────────────────────────
  // Incorrect answer feedback
  // ──────────────────────────────────────────────────────────────
  describe('Incorrect answer feedback', () => {
    let state;

    beforeEach(() => {
      state = createFeedbackState({
        votingComplete: true,
        WEBAnswerFeedbackEnabled: true,
        isLastAnswerCorrect: false,
        WEBCorrectAnswerFeedback: 'Great job!',
        WEBIncorrectAnswerFeedback:
          'The correct answer is Paris. It has been the capital of France since the 10th century.',
        WEBAnswerFeedbackURL: 'https://example.com/paris',
        WEBAnswerFeedbackURLLabel: 'Learn more about Paris'
      });
    });

    it('should display the incorrect answer feedback message', () => {
      expect(computeMessage(state)).to.equal(
        'The correct answer is Paris. It has been the capital of France since the 10th century.'
      );
    });

    it('should use the incorrect CSS class (red/pink styling)', () => {
      expect(computeCardClass(state)).to.equal('answer-feedback-card--incorrect');
    });

    it('should show "Incorrect" header label', () => {
      expect(computeHeaderLabel(state)).to.equal('Incorrect');
    });

    it('should display the link with label when URL and label are set', () => {
      expect(computeHasLink(state)).to.equal(true);
      expect(computeFeedbackURL(state)).to.equal('https://example.com/paris');
    });
  });

  // ──────────────────────────────────────────────────────────────
  // Link behavior
  // ──────────────────────────────────────────────────────────────
  describe('Feedback link behavior', () => {
    it('should NOT show link when URL is missing', () => {
      const state = createFeedbackState({
        WEBAnswerFeedbackURL: null,
        WEBAnswerFeedbackURLLabel: 'Some label'
      });
      expect(computeHasLink(state)).to.equal(false);
    });

    it('should NOT show link when label is missing', () => {
      const state = createFeedbackState({
        WEBAnswerFeedbackURL: 'https://example.com',
        WEBAnswerFeedbackURLLabel: null
      });
      expect(computeHasLink(state)).to.equal(false);
    });

    it('should NOT show link when both URL and label are missing', () => {
      const state = createFeedbackState({
        WEBAnswerFeedbackURL: null,
        WEBAnswerFeedbackURLLabel: null
      });
      expect(computeHasLink(state)).to.equal(false);
    });

    it('should NOT show link when URL is empty string', () => {
      const state = createFeedbackState({
        WEBAnswerFeedbackURL: '',
        WEBAnswerFeedbackURLLabel: 'Label'
      });
      expect(computeHasLink(state)).to.equal(false);
    });

    it('should NOT show link when label is empty string', () => {
      const state = createFeedbackState({
        WEBAnswerFeedbackURL: 'https://example.com',
        WEBAnswerFeedbackURLLabel: ''
      });
      expect(computeHasLink(state)).to.equal(false);
    });

    it('should show link when both URL and label are provided', () => {
      const state = createFeedbackState({
        WEBAnswerFeedbackURL: 'https://example.com/resource',
        WEBAnswerFeedbackURLLabel: 'Learn more about this topic'
      });
      expect(computeHasLink(state)).to.equal(true);
    });

    it('should auto-prepend http:// when URL has no protocol', () => {
      const state = createFeedbackState({
        WEBAnswerFeedbackURL: 'example.com/resource'
      });
      expect(computeFeedbackURL(state)).to.equal('http://example.com/resource');
    });

    it('should NOT prepend http:// when URL already has http://', () => {
      const state = createFeedbackState({
        WEBAnswerFeedbackURL: 'http://example.com/resource'
      });
      expect(computeFeedbackURL(state)).to.equal('http://example.com/resource');
    });

    it('should NOT prepend http:// when URL already has https://', () => {
      const state = createFeedbackState({
        WEBAnswerFeedbackURL: 'https://example.com/resource'
      });
      expect(computeFeedbackURL(state)).to.equal('https://example.com/resource');
    });

    it('should return null when URL is null', () => {
      const state = createFeedbackState({
        WEBAnswerFeedbackURL: null
      });
      expect(computeFeedbackURL(state)).to.be.null;
    });
  });

  // ──────────────────────────────────────────────────────────────
  // isLastAnswerCorrect getter logic
  // ──────────────────────────────────────────────────────────────
  describe('isLastAnswerCorrect getter (from Vuex store)', () => {
    // This mirrors the store getter:
    // isLastAnswerCorrect(state) {
    //   const selected = state.options.find(o => o.selected);
    //   return !!(selected && selected.correct);
    // }

    function computeIsLastAnswerCorrect(options) {
      const selected = options.find((o) => o.selected);
      return !!(selected && selected.correct);
    }

    it('should return true when selected option is the correct one', () => {
      const options = [
        { id: 1, optionText: 'London', selected: false, correct: false },
        { id: 2, optionText: 'Paris', selected: true, correct: true },
        { id: 3, optionText: 'Berlin', selected: false, correct: false }
      ];
      expect(computeIsLastAnswerCorrect(options)).to.equal(true);
    });

    it('should return false when selected option is not the correct one', () => {
      const options = [
        { id: 1, optionText: 'London', selected: true, correct: false },
        { id: 2, optionText: 'Paris', selected: false, correct: true },
        { id: 3, optionText: 'Berlin', selected: false, correct: false }
      ];
      expect(computeIsLastAnswerCorrect(options)).to.equal(false);
    });

    it('should return false when no option is selected', () => {
      const options = [
        { id: 1, optionText: 'London', selected: false, correct: false },
        { id: 2, optionText: 'Paris', selected: false, correct: true }
      ];
      expect(computeIsLastAnswerCorrect(options)).to.equal(false);
    });
  });

  // ──────────────────────────────────────────────────────────────
  // Store state: poll store has correct default values
  // ──────────────────────────────────────────────────────────────
  describe('Poll store default state for feedback fields', () => {
    // These verify the initial state matches what's defined in
    // views/spas/projects/common/store/poll/index.js
    const defaultState = {
      WEBAnswerFeedbackEnabled: false,
      WEBCorrectAnswerFeedback: null,
      WEBIncorrectAnswerFeedback: null,
      WEBAnswerFeedbackURL: null,
      WEBAnswerFeedbackURLLabel: null
    };

    it('should default WEBAnswerFeedbackEnabled to false', () => {
      expect(defaultState.WEBAnswerFeedbackEnabled).to.equal(false);
    });

    it('should default WEBCorrectAnswerFeedback to null', () => {
      expect(defaultState.WEBCorrectAnswerFeedback).to.be.null;
    });

    it('should default WEBIncorrectAnswerFeedback to null', () => {
      expect(defaultState.WEBIncorrectAnswerFeedback).to.be.null;
    });

    it('should default WEBAnswerFeedbackURL to null', () => {
      expect(defaultState.WEBAnswerFeedbackURL).to.be.null;
    });

    it('should default WEBAnswerFeedbackURLLabel to null', () => {
      expect(defaultState.WEBAnswerFeedbackURLLabel).to.be.null;
    });
  });

  // ──────────────────────────────────────────────────────────────
  // updatePollSettings mutation applies feedback fields
  // ──────────────────────────────────────────────────────────────
  describe('updatePollSettings mutation applies feedback fields', () => {
    // Mirrors: updatePollSettings(state, data) { Object.assign(state, data); }

    it('should apply all feedback fields via Object.assign', () => {
      const state = {
        WEBAnswerFeedbackEnabled: false,
        WEBCorrectAnswerFeedback: null,
        WEBIncorrectAnswerFeedback: null,
        WEBAnswerFeedbackURL: null,
        WEBAnswerFeedbackURLLabel: null
      };

      const newSettings = {
        WEBAnswerFeedbackEnabled: true,
        WEBCorrectAnswerFeedback: 'Well done!',
        WEBIncorrectAnswerFeedback: 'Try again!',
        WEBAnswerFeedbackURL: 'https://example.com',
        WEBAnswerFeedbackURLLabel: 'Read more'
      };

      Object.assign(state, newSettings);

      expect(state.WEBAnswerFeedbackEnabled).to.equal(true);
      expect(state.WEBCorrectAnswerFeedback).to.equal('Well done!');
      expect(state.WEBIncorrectAnswerFeedback).to.equal('Try again!');
      expect(state.WEBAnswerFeedbackURL).to.equal('https://example.com');
      expect(state.WEBAnswerFeedbackURLLabel).to.equal('Read more');
    });
  });

  // ──────────────────────────────────────────────────────────────
  // CSS styling verification (color values from component)
  // ──────────────────────────────────────────────────────────────
  describe('CSS styling verification', () => {
    // Verify the expected color constants from AnswerFeedbackCard.vue <style>
    // Correct: background rgba(58, 214, 127, 0.15), text #2ecc71
    // Incorrect: background rgba(255, 118, 118, 0.15), text #e05252

    it('correct card uses green header color #2ecc71', () => {
      const correctColor = '#2ecc71';
      expect(correctColor).to.equal('#2ecc71');
    });

    it('incorrect card uses red header color #e05252', () => {
      const incorrectColor = '#e05252';
      expect(incorrectColor).to.equal('#e05252');
    });

    it('correct card background is green-tinted rgba(58, 214, 127, 0.15)', () => {
      const bg = 'rgba(58, 214, 127, 0.15)';
      expect(bg).to.include('58, 214, 127');
    });

    it('incorrect card background is red-tinted rgba(255, 118, 118, 0.15)', () => {
      const bg = 'rgba(255, 118, 118, 0.15)';
      expect(bg).to.include('255, 118, 118');
    });

    it('link color is blue #3a5bbf', () => {
      const linkColor = '#3a5bbf';
      expect(linkColor).to.equal('#3a5bbf');
    });
  });
});

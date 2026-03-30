<template>
  <transition name="feedback-card">
    <div v-if="show" class="answer-feedback-card" :class="isCorrect ? 'answer-feedback-card--correct' : 'answer-feedback-card--incorrect'" data-iframe-height="1">
      <div class="answer-feedback-card__header">
        <span class="answer-feedback-card__icon">
          <svg v-if="isCorrect" width="18" height="18" viewBox="0 0 18 18" fill="none">
            <circle cx="9" cy="9" r="8" stroke="currentColor" stroke-width="1.5"/>
            <path d="M5.5 9l2.5 2.5 4.5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <svg v-else width="18" height="18" viewBox="0 0 18 18" fill="none">
            <circle cx="9" cy="9" r="8" stroke="currentColor" stroke-width="1.5"/>
            <path d="M6 6l6 6M12 6l-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </span>
        <span class="answer-feedback-card__label">{{ isCorrect ? 'Correct' : 'Incorrect' }}</span>
      </div>
      <p class="answer-feedback-card__message">{{ message }}</p>
      <a
        v-if="hasLink"
        :href="feedbackURL"
        target="_blank"
        rel="noopener noreferrer"
        class="answer-feedback-card__link"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M5.5 2.5H3a1 1 0 00-1 1v7a1 1 0 001 1h7a1 1 0 001-1V8.5M8.5 1.5h4m0 0v4m0-4L6 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        {{ WEBAnswerFeedbackURLLabel }} →
      </a>
    </div>
  </transition>
</template>

<script>
import { mapState, mapGetters } from 'vuex';

export default {
  name: 'AnswerFeedbackCard',
  computed: {
    ...mapState('poll', [
      'votingComplete',
      'WEBAnswerFeedbackEnabled',
      'WEBCorrectAnswerFeedback',
      'WEBIncorrectAnswerFeedback',
      'WEBAnswerFeedbackURL',
      'WEBAnswerFeedbackURLLabel',
      'pollType'
    ]),
    ...mapGetters('poll', [
      'isLastAnswerCorrect'
    ]),
    show() {
      return this.votingComplete && this.WEBAnswerFeedbackEnabled;
    },
    isCorrect() {
      return this.isLastAnswerCorrect;
    },
    message() {
      return this.isCorrect ? this.WEBCorrectAnswerFeedback : this.WEBIncorrectAnswerFeedback;
    },
    feedbackURL() {
      if (!this.WEBAnswerFeedbackURL) return null;
      return this.WEBAnswerFeedbackURL.lastIndexOf('http', 0) === -1
        ? 'http://' + this.WEBAnswerFeedbackURL
        : this.WEBAnswerFeedbackURL;
    },
    hasLink() {
      return !!(this.WEBAnswerFeedbackURL && this.WEBAnswerFeedbackURLLabel);
    }
  }
};
</script>

<style scoped lang="scss">
.answer-feedback-card {
  border-radius: 12px;
  padding: 16px 20px;
  margin-top: 12px;
  margin-bottom: 4px;
  width: 100%;
  box-sizing: border-box;
  word-wrap: break-word;
  overflow-wrap: break-word;
  position: relative;
  z-index: 10;

  &--correct {
    background-color: rgba(58, 214, 127, 0.55);

    .answer-feedback-card__header,
    .answer-feedback-card__icon {
      color: #147a38;
    }
  }

  &--incorrect {
    background-color: rgba(255, 118, 118, 0.55);

    .answer-feedback-card__header,
    .answer-feedback-card__icon {
      color: #a8312b;
    }
  }

  &__header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 700;
    font-size: 16px;
    margin-bottom: 8px;
  }

  &__icon {
    display: flex;
    align-items: center;
  }

  &__message {
    margin: 0 0 10px;
    font-size: 14px;
    color: rgba(0, 0, 0, 0.85);
    line-height: 1.5;
  }

  &__link {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 14px;
    color: #3a5bbf;
    text-decoration: none;
    font-weight: 500;

    &:hover {
      text-decoration: underline;
    }

    svg {
      flex-shrink: 0;
    }
  }
}

@media only screen and (max-width: 480px) {
  .answer-feedback-card {
    padding: 12px 14px;
    border-radius: 10px;

    &__header {
      font-size: 14px;
      gap: 6px;
    }

    &__message {
      font-size: 13px;
    }

    &__link {
      font-size: 13px;
    }
  }
}

.feedback-card-enter-active {
  transition: all 500ms cubic-bezier(0.22, 1, 0.36, 1);
  transition-delay: 300ms;
}

.feedback-card-enter {
  opacity: 0;
  transform: translateY(10px);
}

.feedback-card-enter-to {
  opacity: 1;
  transform: translateY(0);
}
</style>

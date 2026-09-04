<template>
  <transition name="feedback-card">
    <div
      v-if="show"
      class="ranking-scoring-feedback"
      :class="feedbackClass"
      data-iframe-height="1"
    >
      <div class="ranking-scoring-feedback__header">
        <span class="ranking-scoring-feedback__icon">
          <svg v-if="isCorrect && !isLateCorrect" width="18" height="18" viewBox="0 0 18 18" fill="none">
            <circle cx="9" cy="9" r="8" stroke="currentColor" stroke-width="1.5"/>
            <path d="M5.5 9l2.5 2.5 4.5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <svg v-else-if="isLateCorrect" width="18" height="18" viewBox="0 0 18 18" fill="none">
            <circle cx="9" cy="9" r="8" stroke="currentColor" stroke-width="1.5"/>
            <path d="M9 5v5M9 12.5v.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          <svg v-else width="18" height="18" viewBox="0 0 18 18" fill="none">
            <circle cx="9" cy="9" r="8" stroke="currentColor" stroke-width="1.5"/>
            <path d="M6 6l6 6M12 6l-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </span>
        <span class="ranking-scoring-feedback__label">{{ feedbackLabel }}</span>
      </div>
      <p v-if="isLateCorrect" class="ranking-scoring-feedback__late">
        So no score.
      </p>
      <p v-else-if="showPointsEarned" class="ranking-scoring-feedback__points">
        You earned <strong>{{ formattedPoints }}</strong> points
      </p>
      <p v-if="showCorrectOrder" class="ranking-scoring-feedback__correct-order">
        Correct order: {{ correctOrderText }}
      </p>
      <p v-if="!showPointsEarned && !showCorrectOrder && !isLateCorrect" class="ranking-scoring-feedback__thanks">
        Thank you for your answer
      </p>
    </div>
  </transition>
</template>

<script>
import { mapState, mapGetters } from 'vuex';

export default {
  name: 'RankingScoringFeedback',
  computed: {
    ...mapState('poll', [
      'votingComplete',
      'voteLimitReached',
      'options'
    ]),
    ...mapState('pollGroup', [
      'scoring'
    ]),
    ...mapState('voter', [
      'lastVotePoints',
      'lastVoteCorrectAnswer',
      'lastVoteSubmittedLate'
    ]),
    ...mapGetters('poll', [
      'isLastAnswerCorrect',
      'pollType',
      'correctOrder'
    ]),
    show() {
      return (
        this.votingComplete
        && !this.voteLimitReached
        && this.pollType === 'ranking'
        && this.scoring !== 'none'
        && this.correctOrder
      );
    },
    isCorrect() {
      return this.isLastAnswerCorrect;
    },
    isLateCorrect() {
      return this.isCorrect && this.lastVoteSubmittedLate;
    },
    feedbackClass() {
      if (this.isLateCorrect) {
        return 'ranking-scoring-feedback--late';
      }
      if (this.isCorrect) {
        return 'ranking-scoring-feedback--correct';
      }
      return 'ranking-scoring-feedback--incorrect';
    },
    feedbackLabel() {
      if (this.isLateCorrect) {
        return 'Correct but didn\'t finish on time';
      }
      if (this.isCorrect) {
        return 'Correct';
      }
      return 'Incorrect';
    },
    showPointsEarned() {
      return (this.scoring === 'points' || this.scoring === 'pointsAndTiming')
        && this.formattedPoints > 0
        && !this.isLateCorrect;
    },
    formattedPoints() {
      const points = this.lastVotePoints != null ? this.lastVotePoints : 0;
      return Number.isInteger(points) ? points : Math.round(points * 1000) / 1000;
    },
    showCorrectOrder() {
      return !this.isCorrect && !!this.correctOrderText;
    },
    correctOrderText() {
      if (this.lastVoteCorrectAnswer) {
        return this.lastVoteCorrectAnswer;
      }
      if (!this.options || !this.options.length) {
        return '';
      }
      const sorted = [...this.options].sort((a, b) => {
        const aRank = a.correctRank != null ? a.correctRank : a.order;
        const bRank = b.correctRank != null ? b.correctRank : b.order;
        return (aRank || 0) - (bRank || 0);
      });
      return sorted.map((option) => option.text).filter(Boolean).join(', ');
    }
  }
};
</script>

<style scoped lang="scss">
.ranking-scoring-feedback {
  border-radius: 12px;
  padding: 16px 20px;
  margin: 12px 0 4px;
  width: 100%;
  box-sizing: border-box;
  word-wrap: break-word;
  overflow-wrap: break-word;
  position: relative;
  z-index: 10;
  text-align: center;

  &--correct {
    background-color: rgba(58, 214, 127, 0.55);

    .ranking-scoring-feedback__header,
    .ranking-scoring-feedback__icon {
      color: #147a38;
    }
  }

  &--late {
    background-color: rgba(255, 193, 77, 0.55);

    .ranking-scoring-feedback__header,
    .ranking-scoring-feedback__icon,
    .ranking-scoring-feedback__late {
      color: #9a6200;
    }
  }

  &--incorrect {
    background-color: rgba(255, 118, 118, 0.55);

    .ranking-scoring-feedback__header,
    .ranking-scoring-feedback__icon {
      color: #a8312b;
    }
  }

  &__header {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-weight: 700;
    font-size: 16px;
    margin-bottom: 8px;
  }

  &__icon {
    display: flex;
    align-items: center;
  }

  &__points,
  &__correct-order,
  &__thanks,
  &__late {
    margin: 0 0 8px;
    font-size: 14px;
    color: rgba(0, 0, 0, 0.85);
    line-height: 1.5;
  }

  &__points:last-child,
  &__correct-order:last-child,
  &__thanks:last-child,
  &__late:last-child {
    margin-bottom: 0;
  }

  &__correct-order {
    font-weight: 500;
  }

  &__late {
    font-weight: 600;
  }
}

@media only screen and (max-width: 480px) {
  .ranking-scoring-feedback {
    padding: 12px 14px;
    border-radius: 10px;

    &__header {
      font-size: 14px;
      gap: 6px;
    }

    &__points,
    &__correct-order,
    &__thanks,
    &__late {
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

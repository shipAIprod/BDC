<template>
  <section
    :style="answerSurfaceCssVars"
    v-bind:class="[{
    fontLoaded,
    'voting-disabled': !votingEnabled || !isVoteable || voteLimitReached || (isTimerEnded && !isRankingPoll) || votingComplete,
    'has-voted': votingComplete || view === 'correctAnswer',
    'show-results': (view === 'correctAnswer' && WEBResultsEnabled === true) || (isVoteable && votingComplete && WEBResultsEnabled === true) || (!isVoteable && WEBOnPollClosing === 'results'),
    'style-round': cornerStyle === 'round',
    'style-square': cornerStyle === 'square',
    'has-multi-select': showMultiVote,
    'is-ranking-poll': isRankingPoll,
    'has-hover-answer-bg': hasHoverAnswerBg,
    'has-hover-answer-text': hasHoverAnswerText
  }]">
    <!-- Ranking Poll Interface -->
    <div v-if="isRankingPoll" class="ranking-poll-container" :class="{ 'voting-disabled': rankingLocked }">
      <!-- Ranking Drop Zone -->
      <div class="ranking-drop-zone">
        <div v-if="safeRankedOptions.length === 0 && !votingComplete" class="ranking-placeholder">
          <p :style="{ color: answerTextColor }">Drop your choices here</p>
        </div>
        <draggable
          v-model="rankedOptions"
          :group="{ name: 'ranking', pull: !rankingLocked, put: !rankingLocked }"
          @start="onDragStart"
          @end="onDragEnd"
          :disabled="rankingLocked"
          class="ranking-options"
          :class="{ 'is-empty': safeRankedOptions.length === 0 }"
          :animation="0"
          ghostClass="ghost"
          chooseClass="choose"
        >
          <transition-group name="flip-list" tag="div" class="ranking-list">
            <div
              v-for="(option, index) in safeRankedOptions"
              :key="option.id"
              class="ranking-option ranked"
              :style="{ borderColor: answerBorderColor }"
            >
              <div class="drag-handle">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                  <circle cx="3" cy="3" r="1"/>
                  <circle cx="9" cy="3" r="1"/>
                  <circle cx="3" cy="6" r="1"/>
                  <circle cx="9" cy="6" r="1"/>
                  <circle cx="3" cy="9" r="1"/>
                  <circle cx="9" cy="9" r="1"/>
                </svg>
              </div>
              <div class="ranking-number">{{ index + 1 }}</div>
              <div class="option-content">
                <div v-if="option.formattedImage" class="option-image">
                  <img :src="option.formattedImage" alt="">
                </div>
                <div class="option-text">
                  <p :style="{ color: answerTextColor }">{{ option.text }}</p>
                </div>
              </div>
            </div>
          </transition-group>
        </draggable>
      </div>

    <!-- Available Options Zone -->
    <div
      class="available-options-zone"
      v-if="safeAvailableOptions.length > 0 || showResetLabel"
      :style="safeAvailableOptions.length === 0 ? { border: '2px dashed rgba(255, 255, 255, 0.3)' } : {}"
    >
        <div v-if="safeAvailableOptions.length === 0" style="text-align: center; position: relative; top: 20px; font-style: italic; color: rgba(255, 255, 255, 0.3);">
          Drop here to remove from your vote
        </div>
        <draggable
          v-model="availableOptions"
          :group="{ name: 'ranking', pull: !rankingLocked, put: !rankingLocked }"
          class="available-options"
          :class="{ 'is-empty': safeAvailableOptions.length === 0 }"
          :style="safeAvailableOptions.length === 0 ? { position: 'relative', bottom: '10px' } : {}"
          :animation="0"
          ghostClass="ghost"
          chooseClass="choose"
          :disabled="rankingLocked"
        >
          <transition-group name="flip-list" tag="div" style="display: flex; flex-direction: column; gap: 10px; min-height: 60px;">
            <div
              v-for="option in safeAvailableOptions"
              :key="option.id"
              class="ranking-option available"
              :style="{ borderColor: answerBorderColor }"
              @click="onAvailableOptionClick(option)"
            >
              <div class="drag-handle">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                  <circle cx="3" cy="3" r="1"/>
                  <circle cx="9" cy="3" r="1"/>
                  <circle cx="3" cy="6" r="1"/>
                  <circle cx="9" cy="6" r="1"/>
                  <circle cx="3" cy="9" r="1"/>
                  <circle cx="9" cy="9" r="1"/>
                </svg>
              </div>
              <div class="option-circle"></div>
              <div class="option-content">
                <div v-if="option.formattedImage" class="option-image">
                  <img :src="option.formattedImage" alt="">
                </div>
                <div class="option-text">
                  <p :style="{ color: answerTextColor }">{{ option.text }}</p>
                </div>
              </div>
            </div>
          </transition-group>
        </draggable>
      </div>
    </div>

    <!-- Regular Poll Interface -->
    <transition-group v-else appear name="option-list" tag="ul" @after-enter="onAfterEnter">
      <li
        @click="submitVote(option, $event)"
        :class="[`option-list swpoll-vote item${index + 1} showanswer`, {
          active: option.selected,
          selected: option.selected,
          correct: option.correct,
          disabled: (!option.selected && selectedMaxOptions) || votingComplete
        }]"
        :disabled="(!option.selected && selectedMaxOptions) || view === 'correctAnswer' || votingComplete"
        :style="{ borderColor: answerBorderColor }"
        :data-index="index"
        v-for="(option, index) in options" :key="option.id"
      >
        <div class="swbar">
          <div class="swbar-bar" :style="{ backgroundColor: answerBackgroundColor, width: `${option.displayPercent || 0}%` }"></div>
        </div>
        <p class="swperc" :style="{ color: answerTextColor }">
          <span class="swvalue">{{option.displayPercent || 0}}</span>%
        </p>
        <div v-if="showMultiVote" class="swpoll-check">
          <input type="checkbox">
          <svg viewBox="0 0 17 13" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
            <g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" stroke-linecap="round" stroke-linejoin="round">
              <g id="Artboard" transform="translate(-118.000000, -138.000000)" stroke="#08E22C" stroke-width="2">
                <polyline id="Path" points="119.424798 143.943473 125.336893 149.804049 133.424798 139.804049"></polyline>
              </g>
            </g>
          </svg>
        </div>
        <div v-if="option.formattedImage" class="swimg">
          <img :src="option.formattedImage" alt="">
        </div>
        <div class="text">
          <p :style="{ color: answerTextColor }">{{option.text}}</p>
        </div>
      </li>
    </transition-group>
    <transition appear :name="'button-' + options.length">
      <VoteButton v-if="loaded && (showMultiVote || (isRankingPoll && hasRankedOptions))" />
    </transition>
    <transition appear name="next-button">
      <NextButton
        v-if="pollGroupModeActive && (votingComplete || (!isRankingPoll && (WEBCanSkip || isTimerEnded)))"
        :isVoting="isVotingPoll"
      />
    </transition>
    <transition appear name="story-button">
      <StoryButton v-if="votingComplete && WEBNextType === 'storyLink' && WEBResultsEnabled" />
    </transition>
  </section>
</template>

<script>
import { mapState, mapGetters, mapMutations, mapActions } from 'vuex';
import draggable from 'vuedraggable';
import axios from 'axios';
import UserToken from '../../../common/classes/UserToken';
import { resolveRankingVoteResult, isSubmitPastTimeLimit, isRankingCountSatisfied } from '../../../common/utils/rankingScoring';

import VoteButton from './VoteButton';
import NextButton from './NextButton';
import StoryButton from './StoryButton';

export default {
  name: 'Options',
  components: {
    VoteButton,
    NextButton,
    StoryButton,
    draggable
  },
  data() {
    return {
      submitVote: () => {},
      isVotingPoll: false,
      rankedOptions: [],
      availableOptions: [],
      hasVoted: false,
      showResetLabel: false,
      optionsLoadedNotified: false
    };
  },
  computed: {
    ...mapState('poll', [
      'votingEnabled',
      'votingComplete',
      'options',
      'cornerStyle',
      'loaded',
      'fontLoaded',
      'WEBNextType',
      'WEBOnPollClosing',
      'WEBResultsEnabled',
      'isActive',
      'answerTextColor',
      'answerBorderColor',
      'answerBackgroundColor',
      'hoverAnswerBackgroundColor',
      'hoverAnswerTextColor',
      'WEBStoryLinkURL',
      'voteLimitReached',
      'WEBCanSkip',
      'WEBShowCorrectOption',
      'pollId',
      'revision',
      'templateLinks',
      'WEBTimeLimit',
      'WEBCorrectOptionPoints'
    ]),
    ...mapState('pollGroup', ['scoring']),
    ...mapState('voter', [
      'view',
      'rankingVoteStartedAt'
    ]),
    ...mapGetters('poll', [
      'isVoteable',
      'showMultiVote',
      'selectedMaxOptions',
      'captchaEnabled',
      'isTimerEnded',
      'pollType',
      'randomize',
      'correctOrder',
      'restrictedValidationEnabled',
      'restrictedValidationCount'
    ]),
    isRankingPoll() {
      return this.pollType === 'ranking';
    },
    rankingLocked() {
      return this.votingComplete || this.voteLimitReached;
    },
    // Safe filtered arrays for rendering only (not for v-model binding)
    safeRankedOptions() {
      return this.rankedOptions.filter(option => option && option.id);
    },
    safeAvailableOptions() {
      return this.availableOptions.filter(option => option && option.id);
    },
    hasRankedOptions() {
      return isRankingCountSatisfied({
        rankedCount: this.safeRankedOptions.length,
        restrictedValidationEnabled: this.restrictedValidationEnabled,
        restrictedValidationCount: this.restrictedValidationCount,
        optionCount: this.options.length,
      });
    },
    ...mapGetters('pollGroup', [
      'pollGroupModeActive',
      'hasNextPoll',
      'leaderboardEnabled',
    ]),
    hasLeaderBoard() {
      return (this.pollGroupModeActive && (this.WEBNextType === 'leaderboard' && this.leaderboardEnabled));
    },
    displayNext() {
      return (
        this.votingComplete
        || this.isTimerEnded
      ) && (
        this.showMultiVote
        || this.showTimer
        || this.view === 'correctAnswer'
        || this.WEBShowCorrectOption
        || this.WEBResultsEnabled
      );
    },
    hasHoverAnswerBg() {
      const v = this.hoverAnswerBackgroundColor;
      return v != null && String(v).trim() !== '';
    },
    hasHoverAnswerText() {
      const v = this.hoverAnswerTextColor;
      return v != null && String(v).trim() !== '';
    },
    answerSurfaceCssVars() {
      const o = { '--answer-bg': this.answerBackgroundColor };
      if (this.hasHoverAnswerBg) {
        o['--hover-answer-bg'] = this.hoverAnswerBackgroundColor;
      }
      if (this.hasHoverAnswerText) {
        o['--hover-answer-text'] = this.hoverAnswerTextColor;
      }
      return o;
    }
  },
  watch: {
    votingComplete(complete) {
      if (complete) {
        this.scrollToTop();
      }
      if (complete && !this.displayNext) {
        if (this.pollGroupModeActive) {
          this.hasNextPoll ? this.nextPoll() : this.switchView('congratulations');
        } else if (this.nextLink) {
          window.location.href = this.nextLink;
        }
      }
    },
    options: {
      handler(newOptions) {
        if (this.isRankingPoll && newOptions.length > 0 && this.availableOptions.length === 0 && !this.votingComplete && !this.hasVoted) {
          this.initializeRankingOptions();
        }
      },
      immediate: true
    },
    randomize() {
      if (!this.isRankingPoll || this.votingComplete || this.hasVoted) {
        return;
      }
      this.initializeRankingOptions();
    }
  },
  methods: {
    ...mapMutations('poll', [
      'toggleSelection',
      'setOptionActionText',
      'setLastAnswerCorrect'
    ]),
    ...mapActions('poll', [
      'vote',
      'completeVoting'
    ]),
    ...mapActions('voter', [
      'registerVote',
      'switchView'
    ]),
    applyRankingScoringResult(rankingData, serverResult) {
      if (!this.correctOrder || this.scoring === 'none') {
        return;
      }

      const maxPoints = Number(this.WEBCorrectOptionPoints);
      const voteEndedAt = Date.now();
      const submittedLate = isSubmitPastTimeLimit({
        scoring: this.scoring,
        timeLimit: this.WEBTimeLimit,
        voteStartedAt: this.rankingVoteStartedAt,
        voteEndedAt,
        timerEnded: this.isTimerEnded,
      });
      const result = resolveRankingVoteResult({
        pollOptions: this.options,
        rankingOptions: rankingData,
        scoring: this.scoring,
        maxPoints: Number.isFinite(maxPoints) ? maxPoints : 0,
        timeLimit: Number(this.WEBTimeLimit),
        voteStartedAt: this.rankingVoteStartedAt,
        voteEndedAt,
      });

      const orderCorrect = serverResult && typeof serverResult.correct === 'boolean'
        ? serverResult.correct
        : result.orderCorrect;
      let points = serverResult && serverResult.points != null
        ? serverResult.points
        : result.points;

      if (orderCorrect && submittedLate && this.scoring === 'pointsAndTiming') {
        points = 0;
      }

      this.setLastAnswerCorrect(orderCorrect);
      this.$store.commit('voter/setLastVotePoints', points);
      const serverAnswer = serverResult && serverResult.answer && serverResult.answer.text;
      this.$store.commit('voter/setLastVoteCorrectAnswer', serverAnswer || result.correctAnswerText);
      this.$store.commit(
        'voter/setLastVoteSubmittedLate',
        orderCorrect && submittedLate && this.scoring === 'pointsAndTiming'
      );
    },
    ...mapActions('pollGroup', [
      'nextPoll'
    ]),
    throttle(func, limit) {
      var inThrottle;
      var lastFunc;
      var lastRan;
      return function() {
        const context = this;
        const args = arguments;
        if (!inThrottle) {
          func.apply(context, args);
          lastRan = Date.now();
          inThrottle = true;
        } else {
          clearTimeout(lastFunc);
          lastFunc = setTimeout(function() {
            if ((Date.now() - lastRan) >= limit) {
              func.apply(context, args);
              lastRan = Date.now();
            }
          }, limit - (Date.now() - lastRan));
        }
      };
    },
    scrollToTop() {
      try {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (e) {
        window.scrollTo(0, 0);
      }
    },
    async _submitVote(option, event) {
      event.preventDefault();
      if (this.votingComplete || this.view === 'correctAnswer') return;
      let recaptchaToken = null;

      if (this.captchaEnabled) {
        await this.$recaptchaLoaded();
        recaptchaToken = await this.$recaptcha('vote');
      }

      this.toggleSelection(option.id);
      if (!this.showMultiVote) {
        this.isVotingPoll = true;
        this.vote({
          recaptchaToken,
          registerVote: this.registerVote
        }).then(() => {
          this.isVotingPoll = false;
        });
      }

      if (!this.showMultiVote && option.nextLink) {
        if (option.nextLinkType === 'textBlob') {
          this.setOptionActionText(option.nextLink);
        } else {
          window.location.href = `${process.env.VUE_APP_API_URL}${option.nextLink}`;
        }
      }
      if (this.WEBNextType === 'storyLink' && !this.WEBResultsEnabled && this.WEBStoryLinkURL) {
        window.location.href = `${process.env.VUE_APP_API_URL}${this.WEBStoryLinkURL}`;
      }
    },
    notifyOptionsLoaded() {
      if (this.optionsLoadedNotified) {
        return;
      }
      this.optionsLoadedNotified = true;
      this.$emit('on-options-loaded');
    },
    onAfterEnter(el) {
      if (+el.getAttribute('data-index') === this.options.length - 1) {
        this.notifyOptionsLoaded();
      }
    },
    onDragStart() {
      // Drag started
      if (this.availableOptions.length === 0) {
        this.showResetLabel = true;
      }
    },
    onDragEnd() {
      // Clean up any undefined values that vuedraggable might have introduced
      this.rankedOptions = this.rankedOptions.filter(o => o && o.id);
      this.availableOptions = this.availableOptions.filter(o => o && o.id);
      this.showResetLabel = false;
    },
    onAvailableOptionClick(option) {
      if (this.rankingLocked) return;
      if (!option || !option.id) return;

      // If already ranked, do nothing
      const alreadyRanked = this.rankedOptions.some(o => o && o.id === option.id);
      if (alreadyRanked) return;

      // Remove from available list by id (defensive against duplicates)
      this.availableOptions = this.availableOptions.filter(o => o && o.id !== option.id);

      // Append to ranked list as last position
      this.rankedOptions = [...this.rankedOptions, option];

      // Ensure arrays are clean of any undefined
      this.onDragEnd();
    },
    shuffleArray(array) {
      // Fisher-Yates shuffle algorithm
      const shuffled = [...array];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    },
    optionIdsKey(options) {
      return options.map(option => option.id).join(',');
    },
    shuffleAwayFromOrder(options) {
      if (options.length < 2) {
        return [...options];
      }
      const originalKey = this.optionIdsKey(options);
      let shuffled = this.shuffleArray(options);
      for (let attempt = 0; attempt < 12; attempt++) {
        if (this.optionIdsKey(shuffled) !== originalKey) {
          break;
        }
        shuffled = this.shuffleArray(options);
      }
      return shuffled;
    },
    initializeRankingOptions() {
      if (this.isRankingPoll && this.options.length > 0) {
        const orderedOptions = [...this.options]
          .sort((a, b) => (a.order || 0) - (b.order || 0))
          .map(option => ({ ...option }));

        if (this.randomize) {
          this.availableOptions = this.shuffleAwayFromOrder(orderedOptions);
        } else {
          this.availableOptions = orderedOptions;
        }
        this.rankedOptions = [];
        this.$nextTick(() => this.notifyOptionsLoaded());
      }
    },
    async submitRankingVote() {
      if (!this.isRankingPoll || !this.hasRankedOptions) return;

      // Mark as voted to prevent re-initialization from websocket messages
      this.hasVoted = true;

      let recaptchaToken = null;
      if (this.captchaEnabled) {
        await this.$recaptchaLoaded();
        recaptchaToken = await this.$recaptcha('vote');
      }

      this.isVotingPoll = true;

      try {
        // Only send the ranked options with their order
        const rankingData = this.safeRankedOptions.map((option, index) => ({
          optionId: option.id,
          order: index + 1
        }));

        const data = {
          pollId: this.pollId,
          options: rankingData,
          userCookie: new UserToken().getByPollId(this.pollId, this.revision),
          count: 1,
          recaptchaToken
        };

        await axios.post(this.templateLinks.submitVote, data, {
          headers: {
            'Content-Type': 'application/json',
          }
        });

        // Mark voting as complete BEFORE registerVote to prevent options watcher from re-initializing
        await this.completeVoting();

        const serverResult = await this.registerVote(data);
        this.applyRankingScoringResult(rankingData, serverResult);

        this.isVotingPoll = false;
      } catch (e) {
        console.log('Ranking vote error:', e);
        this.isVotingPoll = false;
      }
    }
  },
  created() {
    this.submitVote = this.throttle(this._submitVote, 100);
  },
  mounted() {
    if (this.isRankingPoll && this.options.length > 0) {
      this.initializeRankingOptions();
    }
  }
}
</script>

<style scoped lang="scss">
section {
  flex: 0 0 auto;
  margin-top: 24px;
  min-width: 100px;
  z-index: 100;
}

ul {
  padding: 0;
  list-style: none;
  margin: 0 -1px 0 0;
  @media only screen and (max-width: 650px) {
    & {
      margin: 0px 10px;
    }
  }
}

.has-multi-select {
  .swimg {
    margin-left: -2px !important;
  }
}

.swpoll-vote {
  display: flex;
  align-items: center;
  position: relative;
  color: var(--answer-color);
  border: 1px solid #fff;
  border-radius: var(--answer-radius);
  padding: var(--answer-padding-ver) var(--answer-padding-hor);
  text-decoration: none !important;
  margin-bottom: var(--answer-bottommargin);
  margin-right: 1px;
  transition: background-color 0.3s ease-out, color 0.3s ease-out,
    transform 900ms cubic-bezier(0.230, 1.000, 0.320, 1.000),
    box-shadow 350ms cubic-bezier(0.230, 1.000, 0.320, 1.000);
  transform: scale(1) translate3d(0,0,0);
  opacity: 1;
  backdrop-filter: blur(4px);
  min-height: var(--answer-min-height);
  cursor: pointer;
  background-color: var(--answer-bg);

  &:hover:not(.disabled) {
    .swimg {
      transform: scale(1.1);
      transition-delay: 0s;
    }
  }

  &.disabled {
    pointer-events: none;
  }

  p {
    margin: 0;
  }

  .text {
    padding-right: 50px;
    flex: 1 1 auto;
    position: relative;
    z-index: 1;
    opacity: 0;

    p {
      font-size: var(--answer-fontsize);
      font-weight: var(--answer-fontweight);

      span {
        display: inline;

        &.animateLetter {
          animation: letterPop ease-in-out .35s;
          animation-iteration-count: 1;
          animation-fill-mode: forwards;
          position: relative;
        }
      }
    }
  }

  .swpoll-check {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-right: 12px;
    width: 24px;
    height: 24px;
    border: 1px solid rgba(255,255,255,.8);
    border-radius: 4px;
    position: relative;
    z-index: 2;
    flex: 0 0 auto;

    input {
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
    }

    svg {
      width: 65%;
      height: auto;
      transition: all 500ms cubic-bezier(0.175, 0.885, 0.320, 1.275);
      opacity: 0;
      transform: scale(.2);

      g {
        stroke: var(--button-bg);
      }
    }
  }

  .swbar {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    border-radius: var(--answer-radius);
    overflow: hidden;
    transform: translate3d(0, 0, 0);
    transition: all 750ms cubic-bezier(0.22, 1, 0.36, 1);

    .swbar-bar {
      background-color: var(--result-bar-bg);
      border-radius: var(--answer-radius);
      position: absolute;
      left: 0;
      top: 0;
      width: 0;
      transition: all 750ms cubic-bezier(0.22, 1, 0.36, 1);
      height: 100%;
      opacity: 0;
      visibility: hidden;
    }
  }

  .swperc {
    position: absolute;
    right: 20px;
    top: 50%;
    transform: translateY(-50%);
    opacity: 0;
    transition: all 750ms cubic-bezier(0.22, 1, 0.36, 1);
    visibility: hidden;
    z-index: 1;
  }

  .swimg {
    width: var(--answer-img-width);
    height: var(--answer-img-height);
    border-radius: var(--answer-img-radius);
    overflow: hidden;
    margin: -2px;
    margin-left: -10px;
    margin-right: 14px;
    flex: 0 0 auto;
    transition: all 2500ms cubic-bezier(0.22, 1, 0.36, 1);
    transform: scale(1);

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  &.selected {
    color: var(--answer-active);
    box-shadow: none;

    &:focus {
      color: var(--answer-active);
    }

    .swbar {
      background-color: var(--answer-bg-active);
    }

    .swpoll-check {
      background-color: rgba(255,255,255,.95);
      svg {
        opacity: 1;
        transform: scale(1);
      }
    }
  }
  &:focus {
    color: var(--answer-color);
  }

  .active {
    transform: scale(1.03);
    background-color: var(--answer-bg-active);
    color: var(--answer-active);

    &:focus {
      color: var(--answer-active);
    }

    .swpoll-check {
      background-color: rgba(255, 255, 255, 0.95);
    }

    .swpoll-check svg {
      opacity: 1;
      -webkit-transform: scale(1);
              transform: scale(1);
    }
  }
}

.has-hover-answer-bg {
  .swpoll-vote:hover:not(.disabled):not(.selected):not(.active),
  .swpoll-vote:active:not(.disabled):not(.selected):not(.active) {
    background-color: var(--hover-answer-bg);
    box-shadow: inset 0 0 0 var(--answer-borderwidth) transparent, 0 0 0 3px var(--answer-bordercolor);
  }
}

.has-hover-answer-text {
  .swpoll-vote:hover:not(.disabled):not(.selected):not(.active),
  .swpoll-vote:active:not(.disabled):not(.selected):not(.active) {
    color: var(--hover-answer-text);
    .text p {
      color: var(--hover-answer-text) !important;
    }
  }
}

.voting-disabled {
  .swpoll-vote {
    pointer-events: none;
  }
}

.style-square {

  .swpoll-vote {
    border-radius: 4px;

    .swbar {
      border-radius: 4px;
    }
  }
}

.has-voted {
  .correct {
    .swbar {
      background-color: var(--result-bar-correct-bgRGB);
      .swbar-bar {
        background-color: var(--result-bar-correct-bg);
      }
    }

    &.selected {
      .swbar {
        .swbar-bar {
          background-color: var(--result-bar-correct-bg);
        }
      }
    }
  }
}

.style-veev .has-voted .correct .swbar {
  background-color: transparent;
  .swbar-bar {
    background-color: var(--result-bar-correct-bg) !important;
  }
}

.show-results {

  .swperc {
    opacity: 1;
    visibility: visible;
  }

  .swbar {
    .swbar-bar {
      opacity: 1;
      visibility: visible;
    }
  }

  .selected {

    .swbar {
      background-color: rgba(var(--answer-bg-activeRGB), 0.7);

      .swbar-bar {
        background-color: var(--answer-bg-active);
        opacity: 1;
        visibility: visible;
      }
    }
  }

  .swpoll-vote {

    &:nth-child(1) {

      .swperc,
      .swbar,
      .swbar-bar {
        transition-delay: 300ms;
      }
    }

    &:nth-child(2) {

      .swperc,
      .swbar,
      .swbar-bar {
        transition-delay: 450ms;
      }
    }

    &:nth-child(3) {

      .swperc,
      .swbar,
      .swbar-bar {
        transition-delay: 600ms;
      }
    }

    &:nth-child(4) {

      .swperc,
      .swbar,
      .swbar-bar {
        transition-delay: 750ms;
      }
    }

    &:nth-child(5) {

      .swperc,
      .swbar,
      .swbar-bar {
        transition-delay: 900ms;
      }
    }
  }
}

.option-list-enter-active {
  transition: all 750ms cubic-bezier(0.22, 1, 0.36, 1);
}

.option-list-enter {
  opacity: 0;
  transform: scale(0.8);
}

.option-list-enter-to {
  opacity: 1;
  transform: scale(1);
}

@for $i from 0 through 10 {
  .option-list-enter-active:nth-child(#{$i}) {
    transition-delay: $i * 100ms + 600ms;
  }

  .button-#{$i}-enter-active {
    transition: all 750ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .button-#{$i}-enter {
    opacity: 0;
    transform: scale(0.8);
  }

  .button-#{$i}-enter-to {
    opacity: 1;
    transform: scale(1);
  }

  .button-#{$i}-enter-active {
    transition-delay: ($i+1) * 100ms + 600ms;
  }
}

.fontLoaded {
  .text {
    opacity: 1;
  }
  .swpoll-vote {
    &.disabled {
      opacity: 0.5;
    }
  }
}

.ismultiselect .swpoll-vote.active {
  -webkit-box-shadow: none;
          box-shadow: none;
  background-color: #fff;
  color: #222;
}

.ismultiselect.showresults .swpoll-vote.active {
  -webkit-box-shadow: none;
          box-shadow: none;
  background-color: rgba(var(--answer-bg-activeRGB), 0.7);
  color: var(--answer-active);
}

.hidepercentage .swpoll-votes.swpoll-votes-colorresults .active {
  background-color: var(--danger-color);
  color: var(--white);
  -webkit-animation: shake-horizontal 0.8s cubic-bezier(0.455, 0.03, 0.515, 0.955) both;
          animation: shake-horizontal 0.8s cubic-bezier(0.455, 0.03, 0.515, 0.955) both;
}

.hidepercentage .swpoll-votes.swpoll-votes-colorresults .swpoll-correct.active {
  -webkit-animation: none;
          animation: none;
}

.hidepercentage .swpoll-vote.active {
  -webkit-box-shadow: none;
          box-shadow: none;
  background-color: #fff;
  color: #222;
}

.showresults .swpoll-vote.active {
  color: var(--answer-active);
  background-color: rgba(var(--answer-bg-activeRGB), 0.7);
  color: var(--answer-active);
}

.showresults .swpoll-vote.active .swbar-bar {
  background-color: var(--answer-bg-active);
}

.showresults .swpoll-vote.active .swpoll-check {
  opacity: 1;
  -webkit-box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.15);
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.15);
}

.showresults .swpoll-vote.active.swpoll-correct {
  background-color: rgba(var(--result-bar-correct-bgRGB), 0.7);
  color: var(--white);
}

.showresults .swpoll-vote.active.swpoll-correct .swbar-bar {
  background-color: var(--result-bar-correct-bg);
}

.show-results .swpoll-vote {
  background-color: var(--answer-show-bg);
}

.isHorizontal {
  section {
    margin: 12px auto 0;
  }

  ul {
    display: flex;
        flex-wrap: wrap;
    -webkit-box-pack: center;
        -ms-flex-pack: center;
    justify-content: center;
  }

  .swpoll-vote {
    margin-right: 8px;
    margin-bottom: 8px;
    padding: var(--answer-hor-padding-ver) var(--answer-hor-padding-hor);
    min-height: var(--answer-hor-min-height);
    font-size: var(--answer-hor-fontsize);

    .text {
      p {
        font-size: var(--answer-hor-fontsize);
      }
    }
  }
}

.style-bbl,
.style-veev {

  section {
    margin-left: 175px;
    margin-right: 0;
    padding-left: 22px;

    @media screen and (max-width: 768px) {
      margin-left: -6px;
      padding-right: 22px;
    }

    ul {
      justify-content: initial;

      @media screen and (max-width: 768px) {
        display: block;
      }

      .swpoll-vote {
        width: 48%;

        @media screen and (max-width: 768px) {
          width: 100%;
          max-width: 100%;
          margin-right: 17px;
        }

        .text {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          padding-right: 0;

          p {
            position: relative;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }
      }
    }
  }

  .show-results {
    ul .swpoll-vote .text {
      padding-right: 40px;
    }
  }
}

.style-veev section ul .swpoll-vote .text {
  white-space: normal;
}

.style-covenant {
  .swpoll-vote {
    border: none;
    .text {
      padding-right: 0;
    }
    display: flex;
    flex-direction: column;
    flex: 1;
    text-align: center;
  }
  .swpoll-vote:hover,
  .swpoll-vote:active {
    transform: scale(1.05);
    box-shadow: none;
  }
  .show-results {
    .text p {
      top: -25px;
      position: relative;
      color: var(--text-color) !important;
    }
    .swpoll-vote {
      height: 16px;
      padding: 0;
      margin: 0 22px;
    }
    .swperc {
      display: none;
    }
  }
  section {
    max-width: 720px;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 15px 35px;
    ul {
      width: 100%;
    }
  }
  &.isHorizontal section {
    margin-top: 0;
  }
  &.isHorizontal .show-results {
    margin-top: 30px;
  }
  .has-voted .correct {
    .swbar {
      background-color: transparent;
      .swbar-bar {
        background-color: var(--result-bar-correct-bg) !important;
      }
    }
  }
}
@media screen and (max-width: 768px) {
  .style-covenant {
    section {
      max-width: 550px;
      padding: 10px 15px;
    }
    .swpoll-vote {
      padding: 10px 10px;
    }
    .show-results {
      .swpoll-vote {
        height: 16px;
        padding: 0;
        margin: 0 20px;
      }
    }
    &.isHorizontal .show-results {
      margin-top: 25px;
    }
  }
}
@media only screen and (max-width: 567px) {
  .style-covenant {
    .swpoll-vote {
      padding: 5px 9px;
      .text p {
        font-size: 12px;
      }
    }
    section {
      padding: 10px 0;
    }
    .show-results .swpoll-vote {
      margin: 0 3px;
      .text p {
        top: -20px;
      }
    }
  }
}

// Ranking Poll Styles
.is-ranking-poll {
  // Add extra margin for vote button when ranking poll
  width: 100%;
  #btn-multivote {
    margin-top: 24px;
  }
}

.ranking-poll-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 16px;

  &.voting-disabled {
    pointer-events: none;
    opacity: 0.7;

    .drag-handle {
      cursor: not-allowed;
      opacity: 0.5;
    }

    .ranking-option {
      cursor: default;
    }
  }

  .ghost {
    opacity: 0.0 !important;
  }
  .choose {
    opacity: 0.9 !important;
    background: rgba(255, 255, 255, 0.9) !important;
    border: 2px solid rgba(255, 255, 255, 0.9) !important;
  }


  .ranking-drop-zone {
    min-height: 140px;
    border: 2px dashed rgba(255, 255, 255, 0.9);
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 16px;
    background: rgba(255, 255, 255, 0.05);
    transition: all 0.3s ease;
    position: relative;

    &:hover {
      border-color: rgba(255, 255, 255, 0.5);
      background: rgba(255, 255, 255, 0.08);
    }

    .ranking-placeholder {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      text-align: center;
      width: calc(100% - 32px);
      pointer-events: none; // Allow dragging through placeholder
      z-index: 0;

      p {
        color: rgba(255, 255, 255, 0.5);
        font-style: italic;
        margin: 0;
        font-size: 14px;
      }
    }

    .ranking-options {
      min-height: 100px;
      width: 100%;
      position: relative;
      z-index: 1;

      .ranking-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
        min-height: 100px;
        width: 100%;
      }
    }
  }

  .available-options-zone {
    border-radius: 12px;
    padding: 16px;

    .available-options {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
  }

  .ranking-option {
    display: flex;
    align-items: center;
    padding: 16px;
    background-color: var(--answer-bg);
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-radius: 8px;
    cursor: move;
    position: relative;
    transition: background-color 0.3s ease-out, color 0.3s ease-out, transform 0.3s ease;

    &.ranked {
      border-color: rgba(255, 255, 255, 0.5);
    }

    .drag-handle {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      margin-right: 12px;
      color: rgba(255, 255, 255, 0.6);
      cursor: grab;
      flex-shrink: 0;

      &:active {
        cursor: grabbing;
      }

      svg {
        pointer-events: none;
      }
    }

    .ranking-number {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      background: rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      font-weight: bold;
      font-size: 14px;
      color: #fff;
      margin-right: 12px;
      flex-shrink: 0;
    }

    .option-circle {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      border: 2px solid rgba(255, 255, 255, 0.5);
      border-radius: 50%;
      margin-right: 12px;
      flex-shrink: 0;
    }

    .option-content {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0; // Allow text truncation

      .option-image {
        width: 40px;
        height: 40px;
        border-radius: 4px;
        overflow: hidden;
        flex-shrink: 0;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
      }

      .option-text {
        flex: 1;
        min-width: 0; // Allow text truncation

        p {
          margin: 0;
          font-size: 16px;
          line-height: 1.4;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }
    }
  }

  &.has-hover-answer-bg {
    .ranking-option:hover {
      background-color: var(--hover-answer-bg);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
  }

  &.has-hover-answer-text {
    .ranking-option:hover .option-text p {
      color: var(--hover-answer-text) !important;
    }
  }
}


// Mobile responsive styles for ranking polls
@media only screen and (max-width: 650px) {
  .ranking-poll-container {
    .ranking-option {
      padding: 12px;

      .drag-handle {
        width: 20px;
        height: 20px;
        margin-right: 8px;
      }

      .ranking-number {
        width: 28px;
        height: 28px;
        font-size: 12px;
        margin-right: 8px;
      }

      .option-content {
        gap: 8px;

        .option-image {
          width: 32px;
          height: 32px;
        }

        .option-text p {
          font-size: 14px;
        }
      }
    }
  }
}
</style>

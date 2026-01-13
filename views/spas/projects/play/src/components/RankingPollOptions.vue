<template>
  <div class="ranking-poll-container" :class="{ 'voting-disabled': votingComplete }">
    <!-- Ranking Drop Zone -->
    <div class="ranking-drop-zone">
      <div v-if="safeRankedOptions.length === 0 && !votingComplete" class="ranking-placeholder">
        <p :style="{ color: answerTextColor }">Drop your choices here</p>
      </div>
      <draggable
          v-model="rankedOptions"
          :group="{ name: 'ranking', pull: true, put: !votingComplete }"
          @start="onRankedDragStart"
          @end="onDragEnd"
          @change="onRankedChange"
          :sort="true"
          ghostClass="ghost"
          forceFallback="true"
          :fallbackTolerance="5"
        >
        <transition-group name="flip-list" tag="div" class="ranking-list">
          <div
            v-for="(option, index) in safeRankedOptions"
            :key="option.id"
            class="ranking-option ranked"
          
            :style="{ borderColor: answerBackgroundColor }"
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
    <transition name="available-zone">
      <div
        class="available-options-zone"
        :style="safeAvailableOptions.length === 0 ? { border: '2px dashed rgba(255, 255, 255, 0.3)' } : {}"
      >
        <div v-if="safeAvailableOptions.length === 0" class="available-options-placeholder">
          Drop here to remove from your vote
        </div>
        <draggable
            v-model="availableOptions"
            @start="onAvailableDragStart"
            :group="{ name: 'ranking', pull: true, put: !votingComplete }"
            :sort="true"
            ghostClass="ghost"
            forceFallback="true"
            :fallbackTolerance="5"
            @end="onDragEnd"
            @change="onAvailableChange"
          >
          <transition-group name="flip-list" tag="div" class="available-options">
            <div
              v-for="option in safeAvailableOptions"
              :key="option.id"
              class="ranking-option available"
              :style="{ borderColor: answerBackgroundColor }"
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
    </transition>
  </div>
</template>

<script>
import { mapState, mapGetters, mapActions } from 'vuex';
import draggable from 'vuedraggable';
import axios from 'axios';
import UserToken from '../../../common/classes/UserToken';

export default {
  name: 'RankingPollOptions',
  components: {
    draggable
  },
  props: {
    votingComplete: {
      type: Boolean,
      default: false
    },
    answerTextColor: {
      type: String,
      default: '#fff'
    },
    answerBackgroundColor: {
      type: String,
      default: '#fff'
    }
  },
  data() {
    return {
      rankedOptions: [],
      availableOptions: [],
      hasVoted: false,
      showResetLabel: false,
      isVotingPoll: false,
    };
  },
  computed: {
    ...mapState('poll', [
      'votingEnabled',
      'options',
      'pollId',
      'revision',
      'templateLinks'
    ]),
    ...mapGetters('poll', [
      'captchaEnabled'
    ]),
    // Safe filtered arrays for rendering only (not for v-model binding)
    safeRankedOptions() {
      return this.rankedOptions.filter(
        option =>
          option &&
          option.id 
      );
    },
    safeAvailableOptions() {
        return this.availableOptions.filter(
          option =>
            option &&
            option.id 
        );
    },
    hasRankedOptions() {
      return this.safeRankedOptions.length >= 2;
    }
  },
  watch: {
    options: {
      handler(newOptions) {
        if (newOptions.length > 0 && this.availableOptions.length === 0 && !this.votingComplete && !this.hasVoted) {
          this.initializeRankingOptions();
        }
      },
      immediate: true
    },
    hasRankedOptions: {
      handler(newValue) {
        this.$emit('has-ranked-options-changed', newValue);
      },
      immediate: true
    }
  },
  methods: {
    ...mapActions('poll', [
      'completeVoting'
    ]),
    ...mapActions('voter', [
      'registerVote'
    ]),
    onRankedDragStart(evt) {
      console.log('[START RANKED]', {
          oldIndex: evt.oldIndex,
          item: this.rankedOptions[evt.oldIndex],
        });
    
    },
    onAvailableDragStart(evt) {
          console.log('[START AVAILABLE]', {
        oldIndex: evt.oldIndex,
        item: this.availableOptions[evt.oldIndex],
      });
    },
    onDragEnd(evt) {
      console.log('[DRAG END]', evt);

    },
    onRankedChange(evt) {
      if (!evt.added) return;

      const added = evt.added.element;

      requestAnimationFrame(() => {
    this.availableOptions = this.availableOptions.filter(
      o => o.id !== added.id
    );
  });
      

     
    },
    onAvailableChange(evt) {
      if (!evt.added) return;

      const added = evt.added.element;

      this.rankedOptions = this.rankedOptions.filter(
        o => o.id !== added.id
  );
    },
    onAvailableOptionClick(option) {
      if (this.votingComplete) return;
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
    initializeRankingOptions() {
      if (this.options.length > 0) {
        // Shuffle options to hide the correct order
        this.availableOptions = this.shuffleArray(this.options.map(option => ({ ...option })));
        this.rankedOptions = [];
      }
    },
    async submitRankingVote() {
      if (this.safeRankedOptions.length < 2) return;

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

        await this.registerVote(data);

        this.isVotingPoll = false;
        this.$emit('vote-submitted');
      } catch (e) {
        console.log('Ranking vote error:', e);
        this.isVotingPoll = false;
        this.$emit('vote-error', e);
      }
    }
  },
  mounted() {
    if (this.options.length > 0) {
      this.initializeRankingOptions();
    }
  }
}
</script>

<style scoped lang="scss">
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

    .ranking-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
        min-height: 100px;
        width: 100%;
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

     

    }
  }

  .available-options-zone {
    border-radius: 12px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    
    .available-options {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 12px;
      min-height: 80px;
    }

    .available-options-placeholder {
      text-align: center;
      position: relative;
      top: 20px;
      font-style: italic;
      color: rgba(255, 255, 255, 0.3);
    }
  }

  // Available zone transition animations
  .available-zone-enter-active {
    transition: all 500ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .available-zone-enter {
    opacity: 0;
    transform: translateY(-20px);
  }

  .available-zone-enter-to {
    opacity: 1;
    transform: translateY(0);
  }

  .available-zone-leave-active {
    transition: all 500ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .available-zone-leave {
    opacity: 1;
    transform: translateY(0);
  }

  .available-zone-leave-to {
    opacity: 0;
    transform: translateY(-20px);
  }

  .ranking-option {
    display: flex;
    align-items: center;
    padding: 16px;
    background: rgba(255, 255, 255, 0.1);
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-radius: 8px;
    cursor: move;
    position: relative;

    &:hover {
      background: rgba(255, 255, 255, 0.15);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    &.ranked {
      background: rgba(255, 255, 255, 0.15);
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

<template>
  <section>
    <div class="v-align">
      <div class="inner">
        <h2>Leaderboard</h2>
        <transition-group appear name="option-list" tag="ul">
          <li
            class="option-list swpoll-vote showanswer"
            :class="[`item${index + 1}`, { self: ranking.self }]"
            v-for="(ranking, index) in getLeaderboardList" :key="ranking.voterId"
          >
            <div class="swbar">
              <div class="swbar-bar" :style="{ width: `${ranking.points || 0}%` }"></div>
            </div>
            <p class="swperc">
              <span class="swvalue">{{ranking.points || 0}}</span>
            </p>
            <div class="swimg">
              <div class="v-align">
                <div class="inner">{{ranking.rank || index + 1}}</div>
              </div>
            </div>
            <div class="text">
              <p>{{ranking.name}}</p>
            </div>
            <div class="you" v-if="ranking.self">You</div>
          </li>
        </transition-group>   
        <transition appear name="summary-button">
          <SummaryButton/>
        </transition>     
      </div>
    </div>
  </section>
</template>

<script>
import {
  mapActions,
  mapState
} from 'vuex';

import SummaryButton from './SummaryButton';

export default {
  name: 'Leaderboard',
  components: {
    SummaryButton
  },
  data() {
    return {
      rankings: []
    }
  },
  computed: {
    getLeaderboardList() {
      const rankings = this.rankings;
      if (!rankings.length)  {
        return [];
      }
      if (window.innerWidth <= 768) {
        rankings.splice(4, 2);
      }
      const voter = rankings.find(({ voterId }) => voterId === this.voterId);
      if (voter) {
        voter.self = true;
        return this.roundPoints(rankings);
      }

      rankings.splice(rankings.length-1, 1);
      rankings.push({
        voterId: this.voterId,
        points: this.points,
        name: this.name,
        rank: this.rank,
        self: true
      });
      return this.roundPoints(rankings);
    },
    ...mapState('poll', [
      'group',
      'accountName'
    ]),
    ...mapState('voter', [
      'points',
      'rank',
      'voterId',
      'name'
    ])
  },
  methods: {
    roundPoints(rankings) {
      return rankings.map((ranking) => {
        return {
          ...ranking,
          points: Math.round(ranking.points)
        }
      });
    },
    ...mapActions('voter', [
      'getLeaderboard',
      'getVoterData'
    ])
  },
  async mounted() {
    try {
      [this.rankings] = await Promise.all([
        await this.getLeaderboard({ group: this.group }),
        await this.getVoterData(this.accountName)
      ]);
    } catch (e) {
      this.rankings = [];
    }
  }
}
</script>

<style scoped lang="scss">
section {
  position: absolute;
  top: 40px;
  left: 40px;
  right: 40px;
  bottom: 40px;
  margin: 0 auto;
  min-width: 140px;
  z-index: 100;
  text-align: center;

  > .v-align {
    display: table;
    margin: 0 auto;
    height: 100%;

    > .inner {
      display: table-cell;
      vertical-align: middle;
    }
  }
}

ul {
  padding: 0;
  list-style: none;
  display: inline-block;
}

h2 {
  margin: 0 18px;
  font-size: var(--question-fontsize);
  color: var(--question-color);
  transition: all 500ms cubic-bezier(0.230, 1.000, 0.320, 1.000);
  text-align: left;
}

.swpoll-vote {
  display: flex;
  align-items: center;
  position: relative;
  color: var(--answer-color);
  box-shadow: inset 0 0 0 var(--answer-borderwidth) var(--answer-bordercolor);
  background-color: var(--answer-bg);
  transition: transform 900ms cubic-bezier(0.230, 1.000, 0.320, 1.000),
              box-shadow 350ms cubic-bezier(0.230, 1.000, 0.320, 1.000);
  border-radius: var(--answer-radius);
  padding: var(--answer-padding-ver) var(--answer-padding-hor);
  text-decoration: none !important;
  margin-bottom: var(--answer-bottommargin);
  margin-right: 1px;
  transition: .3s ease-out;
  transform: scale(1) translate3d(0,0,0);
  opacity: 1;
  backdrop-filter: blur(4px);
  min-height: var(--answer-min-height);
  text-align: left;

  // @media screen and (min-aspect-ratio: "2.5/1") {
  //   float: left;
  //   width: calc(33.333% - 10px);
  //   margin-left: 5px;
  //   margin-right: 5px;
  // }

  p {
    margin: 0;
  }

  .text {
    padding-right: 50px;
    flex: 1 1 auto;
    position: relative;
    z-index: 1;

    p {
      font-size: var(--answer-fontsize);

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

  .you {
    padding-right: 15px;
    flex: 1 1 auto;
    position: relative;
    z-index: 1;

    p {
      font-size: var(--answer-fontsize);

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
      background: var(--result-bar-bg);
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
    opacity: 1;
    transition: all 750ms cubic-bezier(0.22, 1, 0.36, 1);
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
    text-align: center;
    background: rgba(255,255,255,0.1);

    > .v-align {
      display: table;
      margin: 0 auto;
      height: 100%;

      > .inner {
        display: table-cell;
        vertical-align: middle;
      }
    }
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

.isHorizontal {
  section {
    margin: 12px auto 0;
    .swimg {
      background: #A8DBFF;
      color: #102B50;
      font-weight: bold;
      font-size: 20px;
    }
    .swperc {
      color: #A8DBFF;
      font-size: 20px;
      font-weight: bold;
    }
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
    top: 10px;

    .v-align {
      display: flex;
      flex-direction: column;
    }

    @media screen and (max-width: 768px) {
      margin-left: -20px;
      width: calc(100% - 40px);
    }

    ul {
      justify-content: initial;

      @media screen and (max-width: 768px) {
        display: block;
      }

      .swpoll-vote {
        position: relative;
        width: calc(33.3333% - 10px);
        margin-left: 0;
        margin-right: 10px;

        @media screen and (max-width: 768px) {
          width: 100%;
          margin-right: 17px;
          padding-right: 0;
        }

        .you {
          position: absolute;
          top: -4px;
          right: -4px;
          height: 14px;
          line-height: 14px;
          font-size: 10px;
          border-radius: 7px;
          padding: 0 6px;
          background: #fff;
          color: #000;
        }

        .text {
          overflow: hidden;
          padding-right: 90px;

          p {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }

        .swimg {
          height: 23px;
          min-width: 23px;
          border-radius: 11.5px;

          .inner {
            font-size: 15px;

            &.sm {
              font-size: 13px;
            }
          }
        }



        &:nth-child(5),
        &:nth-child(6) {
          @media screen and (max-width: 768px) {
            display: none;
          }
        }
      }
    }
  }
}

.style-bbl section ul {
  &:nth-child(1) {
    background: rgba(255,215,0,0.9);
    .swimg {
      background: #fff;
    }
    .text {
      p {
        color: #fff;
      }
    }
    .swperc {
      .swvalue {
        color: #fff;
      }
    }
  }

  &.self {
    background: rgba(0,215,255,0.9);
    .swimg {
      background: #fff;
    }
    .text {
      p {
        color: #fff;
      }
    }
    .swperc {
      .swvalue {
        color: #fff;
      }
    }
  }
}

.style-veev section ul .swpoll-vote .swimg {
  height: 30px;
  width: 30px;
  border-radius: 50%;
  margin-top: -6px;
  margin-bottom: -6px;
  margin-left: -14px;
}

.style-veev section ul .swpoll-vote .swimg {
  background: #a28452 !important;
}
.style-veev.isHorizontal section {
  .swimg,
  .swperc {
    color: white;
  }
}
.style-veev section ul .swpoll-vote .text {
  padding-right: 50px;
}

</style>

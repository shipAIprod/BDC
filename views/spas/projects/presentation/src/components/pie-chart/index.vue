<template>
  <div class="chart-container" :class="{ 'no-data': !hasVotes && !hideResults }">
    <div v-show="(hasVotes || hideText) && !hideResults" class="ex-pie-chart" ref="chart"></div>
    <div v-show="!hasVotes && !hideResults && !hideText" class="info-block">
      <h3 :style="{ color: fontColor }">
        There are no votes yet
      </h3>
    </div>
    <div v-show="hideResults" class="info-block">
      <h3 :style="{ color: fontColor }">
        The results are hidden
      </h3>
    </div>
    <div class="legend">
      <div
        v-for="(item, index) in legendData"
        :key="index"
        class="legend-item"
        :style="{
          'border-left-color': item.color,
          'font-family': fontFamily
        }"
        @mouseover="onChooseLegendItem(index)"
        @mouseleave="resetSliceSelection()"
      >
        <div v-if="smsEnabled" class="sms-message-text-block">
          <span>
            Text {{index + 1}}
          </span>
        </div>
        <div class="answer-block">
          <div v-if="item.image" class="option-image">
            <img :src="item.image" :alt="item.text" />
          </div>
          <div class="text-block">
            <span>
              {{ getLegendItemDescription(item) }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import * as am4core from '@amcharts/amcharts4/core';
import * as charts from '@amcharts/amcharts4/charts';
import am4themes_animated from '@amcharts/amcharts4/themes/animated';
import am4themes_kelly from '@amcharts/amcharts4/themes/kelly';
import { mapGetters, mapState } from 'vuex';
import debounce from 'lodash/debounce';

am4core.useTheme(am4themes_animated);
am4core.useTheme(am4themes_kelly);

export default {
  name: 'pie-chart',
  data() {
    return {
      legendData: [],
      containerElement: null,
      handleScroll: () => {}
    };
  },
  computed: {
    ...mapGetters([
      'fontColor',
      'fontFamily',
      'backgroundColor',
      'hideResults',
      'showPercentages',
    ]),
    ...mapGetters('poll', ['options', 'presentationBackground']),
    ...mapState({
      totalVotes: (state) => state.poll.totalVotes,
      smsEnabled: (state) => state.poll.smsEnabled
    }),
    hasVotes() {
      return this.options.some(option => option.displayPercent > 0);
    },
    hideText() {
      return this.options.every(option => typeof option.displayPercent === 'undefined');
    }
  },
  methods: {
    buildPie() {
      this.chart && this.chart.dispose();
      const chart = am4core.create(this.$refs.chart, charts.PieChart);
      chart.radius = am4core.percent(90);

      const series = chart.series.push(new charts.PieSeries());
      series.data = this.options;
      series.dataFields.category = 'text';
      series.dataFields.value = 'displayPercent';

      series.ticks.template.disabled = true;
      series.alignLabels = false;
      series.labels.template.adapter.add('text', (_, target) => {
        const { percent } = target.dataItem.values.value;
        return !percent
          ? ''
          : this.showPercentages
            ? `${Math.round(percent)}%`
            : Math.round(percent / 100 * this.totalVotes);
      });
      series.labels.template.radius = am4core.percent(-40);
      series.labels.template.fill = am4core.color(this.fontColor || '#000000');
      if (this.presentationBackground) {
        const color = new am4core.Color();
        color.alpha = 0;
        series.slices.template.stroke = color;
      } else {
        series.slices.template.stroke = am4core.color(this.backgroundColor);
        series.slices.template.strokeWidth = 4;
      }

      series.slices.template.adapter.add('tooltipText', (_, target) => {
        const { percent } = target.dataItem.values.value;
        const { category } = target.dataItem.properties;
        const value = this.showPercentages
          ? `${Math.round(percent)}%`
          : `${Math.round(percent / 100 * this.totalVotes)}`;

        return `${category}: ${value}`;
      });
      series.tooltip.maxWidth = 200;
      series.tooltip.label.wrap = true;
      series.tooltip.label.textAlign = 'middle';

      chart.innerRadius = am4core.percent(20);
      chart.fontFamily = this.fontFamily;

      this.updateLegendData(chart, this.options);

      this.chart = chart;
      this.series = series;
    },
    getLegendItemDescription(optionItem) {
      if (this.hideResults) return optionItem.text;
      return this.showPercentages
        ? `${optionItem.text} - ${optionItem.displayPercent || 0}%`
        : `${optionItem.text} - ${(Math.round(optionItem.percent / 100 * this.totalVotes) || 0)}`;
    },
    onChooseLegendItem(index) {
      const slice = this.series.slices.getIndex(index);
      if (slice) slice.isHover = true;
    },
    resetSliceSelection() {
      this.series.slices.each(slice => {
        slice.isHover = false;
      });
    },
    updateLegendData(chart, options) {
      this.legendData = options.map((option, index) => ({
        text: option.text,
        displayPercent: option.displayPercent,
        image: option.formattedImage,
        color: chart.colors.getIndex(index),
        percent: option.percent
      }));
    },
    _handleScroll() {
      const chartElement = document.querySelector('.ex-pie-chart div');
      const infoElements = document.querySelectorAll('.info-block');
      const scrollTop = this.containerElement.scrollTop;
      const containerMargin = 55;
      const bodySize = document.querySelector('body').offsetHeight;

      const titleHeight = document.querySelector('.ex-poll-head').offsetHeight;
      chartElement.style.top = `${scrollTop > containerMargin + titleHeight ? scrollTop - containerMargin - titleHeight : 0}px`;
      infoElements.forEach((item) => {
        item.style.marginTop = `${bodySize / 2 + scrollTop - containerMargin - titleHeight}px`;
      });
    }
  },
  watch: {
    fontColor() {
      this.series.labels.template.fill = am4core.color(this.fontColor);
    },
    fontFamily() {
      this.chart.fontFamily = this.fontFamily;
    },
    backgroundColor() {
      this.series.slices.template.stroke = am4core.color(this.backgroundColor);
    },
    presentationBackground() {
      if (this.presentationBackground) {
        this.series.slices.template.strokeOpacity = 0;
      } else {
        this.series.slices.template.strokeOpacity = 1;
        this.series.slices.template.stroke = am4core.color(this.backgroundColor);
      }
    },
    options: {
      handler(options) {
        const isTheSameOptions =
          options.length === this.series.data.length
          && options.every((opt, i) => this.series.data[i].text === opt.text);

        if (isTheSameOptions) {
          // animate new votes
          for (let i = 0; i < options.length; i++) {
            this.series.data[i] = options[i];
          }

          this.chart.invalidateRawData();
        } else {
          // reload chart with new options
          this.series.data = options;
        }

        this.updateLegendData(this.chart, this.options);
      },
      deep: true
    },
    showPercentages() {
      this.buildPie();
    }
  },
  mounted() {
    am4core.addLicense('CH272562478');
    this.buildPie();
  },
  beforeDestroy() {
    if (this.chart) {
      this.chart.dispose();
    }
  },
  created () {
    this.handleScroll = debounce(this._handleScroll, 50);

    this.containerElement = document.querySelector('.ex-content');
    this.containerElement.addEventListener('scroll', this.handleScroll);
  },
  destroyed () {
    this.containerElement.removeEventListener('scroll', this.handleScroll);
  },
};
</script>

<style scoped lang="scss">
.chart-container {
  display: flex;
  flex: 1;
  .info-block {
    width: 100%;
    margin-top: 30vh;

    h3 {
      text-align: center;
    }
  }
  &.no-data {
    align-items: start;
  }
}
.ex-pie-chart {
  width: 100%;
  display: flex;
  align-self: stretch;
  height: 80vh;
}
@media screen and (max-width: 1600px) {
  .ex-pie-chart {
    height: 78vh;
  }
}
@media screen and (max-width: 1200px) {
  .ex-pie-chart {
    height: 65vh;
  }
}
.legend {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-self: center;

  .legend-item {
    display: flex;
    width: 100%;
    border-radius: 10px;
    background-color: #fff;
    margin-top: 8px;
    text-align: center;
    border-left: 16px solid;
    word-break: break-all;
  }

  .answer-block {
    margin-left: 15px;
    display: flex;
    min-height: 60px;
  }

  .text-block {
    display: flex;
    flex-direction: column;
    justify-content: center;

    span {
      margin-right: 20px;
    }
  }

  .sms-message-text-block {
    display: flex;
    align-items: center;
    min-height: 60px;

    span {
      position: relative;
      z-index: 2;
      background-color: #000;
      color: #fff;
      border-top-left-radius: 4px;
      border-bottom-left-radius: 4px;
      padding: 4px 12px 3px 8px;
      line-height: 1em;
      font-weight: 600;
      margin-left: 2px;
      height: 28px;
      width: 100px;
    }

    span:after {
      content: "";
      border-left: 10px solid #000;
      border-top: 14px solid transparent;
      border-bottom: 14px solid transparent;
      width: 0;
      height: 0;
      position: absolute;
      right: -10px;
      top: 0;
    }
  }

  span {
    font-size: 20px;
    font-weight: 600;
  }

  .option-image {
    display: flex;
    justify-content: center;
    align-items: center;
    margin: 4px;
    width: 120px;

    img {
      width: 120px;
      height: auto;
      object-fit: cover;
      border-radius: 4px;
    }
  }
}
</style>
<style>
.ex-pie-chart > div:first-of-type,
.info-block {
  transition: all 1s ease 0s;
}
</style>

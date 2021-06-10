<template>
  <div
    class="ex-wordcloud" ref="chartdiv"
    :class="{ 'ex-wordcloud-overlay' : true }">
  </div> <!-- @todo -->
</template>

<script>
import * as am4core from '@amcharts/amcharts4/core';
import * as am4plugins from '@amcharts/amcharts4/plugins/wordCloud';
import am4themes_animated from '@amcharts/amcharts4/themes/animated';
import kelly from '@amcharts/amcharts4/themes/kelly';

import {
  mapGetters,
  mapActions
} from 'vuex';

am4core.useTheme(am4themes_animated);

export default {
    name: 'word-cloud',
    data() {
      return {

      }
    },
    computed: {
      ...mapGetters([
        'fontColor',
        'fontFamily',
        'wordCloudTheme',
        'wcThemeColorCode'
      ]),
      ...mapGetters('poll', [
        'wordCloudData'
      ])
    },
    methods: {
      trimWords() {
        return this.wordCloudData.map((item) =>
          ({
            weight: item.weight,
            tag: item.tag.substring(0, 25)
          })
        )
      },
      buildWordCloud() {
        this.chart && this.chart.dispose();
        const chart = am4core.create(this.$refs.chartdiv, am4plugins.WordCloud);
        const series = chart.series.push(new am4plugins.WordCloudSeries());
        chart.fontFamily = this.fontFamily;
        series.data = this.trimWords();
        const color = this.fontColor || this.wcThemeColorCode;
        if (color === 'multiColor') {
          am4core.useTheme(kelly);
          series.colors = new am4core.ColorSet();
        } else {
          series.labels.template.fill = am4core.color(this.fontColor || this.wcThemeColorCode || '#000000');
        }
        series.dataFields.word = 'tag';
        series.dataFields.value = 'weight';
        series.randomness = 0.6;
        series.minFontSize = am4core.percent(4);
        series.angles = [0];
        this.chart = chart;
      },
      ...mapActions('poll', [
        'loadWordCloudResults'
      ])
    },
    watch: {
      fontColor() {
        this.buildWordCloud();
      },
      fontFamily() {
        this.buildWordCloud();
      },
      wordCloudData: {
        handler: function() {
          this.buildWordCloud();
        },
        deep: true
      },
      wordCloudTheme() {
        this.buildWordCloud();
      }
    },
    beforeDestroy() {
      if (this.chart) {
        this.chart.dispose();
      }
    },
    mounted() {
      am4core.addLicense('CH272562478');
    }
}
</script>

<style lang="scss" scoped>
  .ex-wordcloud {
    flex: 1 1 auto;
    width: 100%;
    height: 100%;
  }
</style>

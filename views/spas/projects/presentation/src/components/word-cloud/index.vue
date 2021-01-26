<template>
    <div
      class="ex-wordcloud" ref="chartdiv"
      :class="{ 'ex-wordcloud-overlay' : true }">
      hello
    </div> <!-- @todo -->
</template>

<script>
import * as am4core from '@amcharts/amcharts4/core';
import * as am4plugins from '@amcharts/amcharts4/plugins/wordCloud';
import am4themes_animated from '@amcharts/amcharts4/themes/animated';

am4core.useTheme(am4themes_animated);

export default {
    name: 'word-cloud',
    data() {
      return {
        textColor: '#102037' // @todo
      }
    },
    // props: {
    //   wordCloudData: {
    //     type: Array
    //   },
    //   overlayMode: {
    //     type: Boolean
    //   },
    //   textColor: {
    //     type: String
    //   }
    // },
    mounted() {
      let chart = am4core.create(this.$refs.chartdiv, am4plugins.WordCloud);

      let series = chart.series.push(new am4plugins.WordCloudSeries());
      // series.text = { // @todo
      //   words: "The plates will still shift and the clouds will still spew the sun will slowly rise and the moon will follow too",
      //   textColor: '#fff'
      // };

      // series.text = 'The plates will still shift and the clouds will still spew the sun will slowly rise and the moon will follow too';
      series.data = [{
        "tag": "Breaking News",
        "weight": 1
      }, {
        "tag": "Environment",
        "weight": 1
      }, {
        "tag": "Politics",
        "weight": 2
      }, {
        "tag": "Business",
        "weight": 3
      }, {
        "tag": "Lifestyle",
        "weight": 4
      }, {
        "tag": "World",
        "weight": 5
      }, {
        "tag": "Sports",
        "weight": 6
      }, {
        "tag": "Fashion",
        "weight": 7
      }, {
        "tag": "Education",
        "weight": 8
      }]
      console.log('this.textColor', this.textColor);
      series.labels.template.fill = am4core.color(this.textColor);

      series.dataFields.word = "tag";
      series.dataFields.value = "weight";
      this.chart = chart;
    },
    beforeDestroy() {
      if (this.chart) {
        this.chart.dispose();
      }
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

<template>
    <div 
      class="ex-wordcloud" ref="chartdiv"
      :class="{ 'ex-wordcloud-overlay' : true }"></div> <!-- @todo -->
</template>

<script>
import * as am4core from "@amcharts/amcharts4/core";
import * as am4plugins from "@amcharts/amcharts4/plugins/wordCloud";
import am4themes_animated from "@amcharts/amcharts4/themes/animated";

am4core.useTheme(am4themes_animated);

export default {
    name: 'word-cloud',
    props: {
      textColor: {
        type: String
      }
    },
    data() {
      return {
        textColor: '#102037' // @todo
      }
    },
    mounted() {
      let chart = am4core.create(this.$refs.chartdiv, am4plugins.WordCloud);

      let series = chart.series.push(new am4plugins.WordCloudSeries());
      series.text = { // @todo
        words: "The plates will still shift and the clouds will still spew the sun will slowly rise and the moon will follow too",
        textColor: '#fff'
      };
      series.labels.template.fill = am4core.color(this.textColor);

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
  }
</style>
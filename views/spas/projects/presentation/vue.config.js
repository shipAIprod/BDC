const WebpackMd5Hash = require('webpack-md5-hash');

module.exports = {
  css: {
    loaderOptions: {
      sass: {
        prependData: `
        @import "@/assets/scss/main.scss";
        `
      }
    }
  },
  outputDir: '../../../../public/presentation',
  publicPath: process.env.VUE_APP_PUBLIC_PATH,
  indexPath: '../../views/presentation.ejs',
  transpileDependencies: ['@amcharts', 'vue-accessible-color-picker'],
  configureWebpack: {
    plugins: [
      new WebpackMd5Hash()
    ],
    module: {
      rules: [
        {
          test: /\.html$/i,
          use: 'raw-loader',
        },
      ],
    }
  }
}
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
  // Disable ESLint during development
  lintOnSave: true,
  // Configure dev server for Docker
  devServer: {
    public: 'localhost:8082',
    disableHostCheck: true,
    sockHost: 'localhost',
    sockPort: 8082
  },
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

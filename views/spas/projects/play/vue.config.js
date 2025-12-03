const CopyPlugin = require("copy-webpack-plugin");

module.exports = {
  publicPath: process.env.VUE_APP_PUBLIC_PATH,
  outputDir: '../../../../public/nextGen', 
  indexPath: '../../../nextGen.ejs',
  // Disable ESLint during development
  lintOnSave: false,
  // Configure dev server for Docker
  devServer: {
    public: 'localhost:8081',
    disableHostCheck: true,
    sockHost: 'localhost',
    sockPort: 8081
  },
  configureWebpack: {
    module: {
      rules: [
        {
          test: /\.html$/i,
          use: 'raw-loader',
        },
      ],
    },
    plugins: [
      new CopyPlugin({
        patterns: [{
          from: 'webfonts/FordAntenna*',
          context: 'src/assets',
          to: '../../public/nextgen/'
        }]
      })
    ]
  }
};

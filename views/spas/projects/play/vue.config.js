const CopyPlugin = require("copy-webpack-plugin");

module.exports = {
  publicPath: process.env.VUE_APP_PUBLIC_PATH,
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

const CopyPlugin = require("copy-webpack-plugin");

module.exports = {
  // outputDir: '../../../../public/nextgen',
  publicPath: process.env.VUE_APP_PUBLIC_PATH,
  // indexPath: '../../views/nextGen.ejs',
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

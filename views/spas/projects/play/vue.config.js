const WebpackMd5Hash = require('webpack-md5-hash');

module.exports = {
  outputDir: '../../../../public/nextgen',
  publicPath: process.env.VUE_APP_PUBLIC_PATH,
  indexPath: '../../views/nextGen.ejs',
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
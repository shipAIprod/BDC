module.exports = {
  outputDir: '../../public/nextgen', 
  publicPath: '/static/nextgen',
  indexPath: '../../views/nextGen.ejs',
  configureWebpack: {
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
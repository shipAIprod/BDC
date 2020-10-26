module.exports = {
  outputDir: '../../public/nextgen', 
  publicPath: '/s/static/nextgen',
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
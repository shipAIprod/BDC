module.exports = {
  outputDir: '../../public/nextgen', 
  publicPath: process.env.VUE_APP_PUBLIC_PATH,
  indexPath: '../../views/nextGen.ejs',
  configureWebpack: {
    plugins: [

    ],
    module: {
      rules: [
        {
          test: /\.html$/i,
          use: 'raw-loader',
        },
      ],
    },
    output: {
      filename: 'js/[name].[contenthash].js',
      chunkFilename: 'js/[name].[contenthash].js'
    }
  }
}
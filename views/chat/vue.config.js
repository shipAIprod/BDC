module.exports = {
  outputDir: '../../public/chat', 
  publicPath: process.env.VUE_APP_PUBLIC_PATH,
  indexPath: '../../views/chat.ejs',
  productionSourceMap: process.env.NODE_ENV === 'production'
}
const CopyPlugin = require("copy-webpack-plugin");

module.exports = {
  publicPath: process.env.VUE_APP_PUBLIC_PATH,
  outputDir: '../../../../public/nextGen',
  // Explicitly enable filename hashing for all builds
  filenameHashing: true,
  // Disable ESLint during development
  lintOnSave: false,
  // Configure dev server for Docker
  devServer: {
    public: 'localhost:8081',
    disableHostCheck: true,
    sockHost: 'localhost',
    sockPort: 8081
  },
  // Use chainWebpack for more reliable configuration
  chainWebpack: (config) => {
    // Enable hashing for ALL builds (prod, staging, preprod, local)
    // Vue CLI sets NODE_ENV to 'production' for all build commands
    const isBuild = process.env.NODE_ENV === 'production' || process.argv.includes('build');
    
    if (isBuild) {
      // Force filename hashing for JS files - override Vue CLI defaults
      // Use .tap() to modify after Vue CLI sets defaults
      config.output
        .filename('js/[name].[contenthash:8].js')
        .chunkFilename('js/[name].[contenthash:8].js');
    }
    
    // Add HTML loader rule
    config.module
      .rule('html')
      .test(/\.html$/i)
      .use('raw-loader')
      .loader('raw-loader');
  },
  configureWebpack: (config) => {
    // Force hashing in configureWebpack (runs after chainWebpack)
    // This ensures it works even if Vue CLI overrides chainWebpack settings
    const isBuild = process.env.NODE_ENV === 'production' || process.argv.includes('build');
    
    if (isBuild) {
      // Force override to ensure hashing is applied
      if (!config.output) {
        config.output = {};
      }
      config.output.filename = 'js/[name].[contenthash:8].js';
      config.output.chunkFilename = 'js/[name].[contenthash:8].js';
    }
    
    // Add CopyPlugin
    if (!config.plugins) {
      config.plugins = [];
    }
    config.plugins.push(
      new CopyPlugin({
        patterns: [{
          from: 'webfonts/FordAntenna*',
          context: 'src/assets',
          to: '../../public/nextgen/'
        }]
      })
    );
  },
  // Ensure CSS files also use contenthash for all builds (prod, staging, preprod, local)
  css: {
    extract: (process.env.NODE_ENV === 'production' || process.argv.includes('build')) ? {
      filename: 'css/[name].[contenthash:8].css',
      chunkFilename: 'css/[name].[contenthash:8].css'
    } : false
  }
};

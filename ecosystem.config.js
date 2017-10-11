module.exports = {

  apps: [{
    name: 'ballot-app',
    script: 'src/index.js',
    watch: true,
    ignore_watch: ["node_modules", "spec"],
    watch_options: {
      followSymLinks: true
    },
    env: {
      NODE_ENV: "local",
      PORT: 9000,
      CDN_ORIGIN: '',
      TWILIO_ACCOUNT_SID: 'AC5a150dbb030c2d146da4836404399fce',
      TWILIO_AUTH_TOKEN: 'd3da24755a5d0820cc7fce5f64eb641c',
      twitterAppKey: '51iEIUQZBiTPb6scVqhRyA',
      twitterAppSecret: 'vxlvlvjWifA95QMantNZNix6NnT2Y05zJRwEOamRrs',
      twitterAuthCallback: 'https://pollqa.excitem.com/api/auth/twitter/complete',
      AWS_ACCESS_KEY: 'AKIAJA3A3IV4IFGVOSQA',
      AWS_SECRET: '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',
      AWS_API_GW_ACCESS_KEY: 'AKIAITU7HKFBILIGMX2A',
      AWS_API_GW_ACCESS_SECRET: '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',
      AWS_API_GW_CTRL_API_URL: 'https://votel.excitem.com',
      AUTH_API_URL: 'https://authl.excitem.com',
      SERVERLESS_REGION: 'us-west-1',
      AWS_SERVERLESS_STAGE: 'local',
      API_ROOT: 'http://localhost:9000/',
      stripePublishableKey: 'pk_test_x92KXQbyZ2QdschTVW8h3NAo',
      stripeSecretKey: 'sk_test_GbCK3jYIUQe5uAXZBhdeOarW',
      supportMail: '',
      MASTER_PASSWORD_HASH: '4fcc5a0be9ee68904f20f7b15a3648c56cd56c23f4a3bea3c88c9935b579d2d0',
      CRON_AUTH_TOKEN_HASH: '861949948490c938527833bd520fd7ff97cdc2f512b62a24bfefb251d7a2504d',
      BACKGROUND_BASE_PATH: 'https://static.excitem.com'
    },
    env_staging: {
      NODE_ENV: "staging",
      CDN_ORIGIN: 'https://pq.excitem.com',
      AWS_API_GW_CTRL_API_URL: 'https://voteqa.excitem.com',
      AUTH_API_URL: 'https://authqa.excitem.com',
      SERVERLESS_REGION: 'us-east-2',
      AWS_SERVERLESS_STAGE: 'staging',
      DATABASE_URL: 'ballot-staging.chzlhqromgxp.us-east-1.rds.amazonaws.com',
      DATABASE_NAME: 'ballot_staging',
      DATABASE_USER: 'excitem',
      DATABASE_PASSWORD: 'mIRKXwmw?4PUA#&c',
      API_ROOT: '/s/',
      supportMail: 'qa@excitem.tv',
      MASTER_PASSWORD_HASH: '4fcc5a0be9ee68904f20f7b15a3648c56cd56c23f4a3bea3c88c9935b579d2d0',
      CRON_AUTH_TOKEN_HASH: '1bb2b500b7cdab822c4bfb9282099ded5587118df3c6834660d375c547a801f4'
    },
    env_prod: {
      NODE_ENV: "prod",
      CDN_ORIGIN: 'https://p.excitem.com',
      AWS_API_GW_CTRL_API_URL: 'https://vote.excitem.com',
      AUTH_API_URL: 'https://auth.excitem.com',
      SERVERLESS_REGION: 'us-east-1',
      AWS_SERVERLESS_STAGE: 'dev',
      twitterAuthCallback: 'https://poll.excitem.com/api/auth/twitter/complete',
      DATABASE_URL: 'ballot-prod.chzlhqromgxp.us-east-1.rds.amazonaws.com',
      DATABASE_NAME: 'ballot_staging',
      DATABASE_USER: 'excitem',
      DATABASE_PASSWORD: 'O4Ll#2C5nt#llUiXF$z?J4g$D0?bGM',
      API_ROOT: '/s/',
      stripePublishableKey: 'pk_live_1ka4HVUg0OI4Ec5qb9XGviJ6',
      stripeSecretKey: 'sk_live_X59H7debpkc21anAVQqmQ7Zy',
      supportMail: 'info@excitem.tv',
      MASTER_PASSWORD_HASH: '4fcc5a0be9ee68904f20f7b15a3648c56cd56c23f4a3bea3c88c9935b579d2d0',
      CRON_AUTH_TOKEN_HASH: 'c6f8c17da32d3eff4b076964daed164c6ebef47a3e23c38689878f6a05e596d3'
    },
    instances: 1,
    exec_mode: "cluster"
  }]
};

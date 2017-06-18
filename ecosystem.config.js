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
            twitterAppKey: '51iEIUQZBiTPb6scVqhRyA',
            twitterAppSecret: 'vxlvlvjWifA95QMantNZNix6NnT2Y05zJRwEOamRrs',
            twitterAuthCallback: 'https://pollqa.excitem.com/api/auth/twitter/complete'
        },
        env_staging: {
            NODE_ENV: "staging",
            PORT: 9000,
            DATABASE_URL: 'ballot-staging.chzlhqromgxp.us-east-1.rds.amazonaws.com',
            DATABASE_NAME: 'ballot_staging',
            DATABASE_USER: 'excitem',
            DATABASE_PASSWORD: 'mIRKXwmw?4PUA#&c',
            twitterAppKey: '51iEIUQZBiTPb6scVqhRyA',
            twitterAppSecret: 'vxlvlvjWifA95QMantNZNix6NnT2Y05zJRwEOamRrs',
            twitterAuthCallback: 'https://pollqa.excitem.com/api/auth/twitter/complete'
        },
        instances: 1,
        exec_mode: "cluster"
    }]
};

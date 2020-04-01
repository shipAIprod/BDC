import compression from 'compression';
import bodyParser from 'body-parser';
import expressJwt from 'express-jwt';

import lusca from 'lusca';
import cors from 'cors';

import config from './environment';

import * as UserController from '../../src/api/users/users.controller';
import User from '../models/user';

export default function(app) {
  const env = app.get('env');

  app.use((req, res, next) => {
    // check for AJAX request and turn off caching
    if (req.xhr) res.set('Expires', '-1');
    next();
  });

  app.use(cors());
  app.use(compression());
  app.use(bodyParser.urlencoded({extended: false}));
  app.use(bodyParser.json({
    verify(req, res, buf) {
      const url = req.originalUrl;
      if (url.indexOf('/stripe/event') !== -1) {
        req.rawBody = buf.toString();
      } else {
        req.rawBody = buf;
      }
    }
  }));
  app.use(expressJwt({secret: config.jwt.secret, requestProperty: 'token'})
    .unless({
      path: [
        {url: /\/favicon\.ico/ig, methods: ['GET']},
        {url: /\/play\//ig, methods: ['GET']},
        {url: /\/questionAnswer\//ig, methods: ['GET']},
        {url: /\/presentation\/(poll|user|login|custom)/ig, methods: ['GET', 'POST', 'PUT']},
        {url: /\/auth\//ig, methods: ['POST', 'GET']},
        {url: /^\/static\//ig, methods: ['GET']},
        {url: /\/users\/?$/ig, methods: ['POST']},
        {url: /\/users\/scheduled\/\d+$/ig, methods: ['DELETE']},
        {url: /\/stripe\//ig, methods: ['POST']},
        {url: /\/plan\//ig, methods: ['GET']},
        {url: /\/poll\/scheduled\/start/ig, methods: ['POST']},
        {url: /\/poll\/scheduled\/stop/ig, methods: ['POST']},
        {url: /\/poll\/scheduled\/report\/\w+$/ig, methods: ['GET']},
        {url: /\/poll\/stopL/ig, methods: ['PUT']},
        {url: /\/poll\/activateL/ig, methods: ['PUT']},
        {url: /\/poll\/\w+\/active/ig, methods: ['GET']},
        {url: /\/poll\/\w+\/activePollId/ig, methods: ['GET']},
        {url: /\/poll\/\d+$/ig, methods: ['GET']},
        {url: /\/poll\/data/ig, methods: ['GET']},
        {url: /\/poll\/vote\/percentages/ig, methods: ['GET']},
        {url: /\/poll\/vote\/submit/ig, methods: ['POST']},
        {url: /\/registration/ig, methods: ['GET', 'POST']},
        {url: /\/poll\/list\/public/ig, methods: ['GET']},
        {url: /\/password\/\w+\/?$/ig, methods: ['POST']},
        {url: /\/password\/reset\/?$/ig, methods: ['PUT']},
        {url: /\/response\/insert\/limits/ig, methods: ['GET']},
        {url: /\/migrate/ig, methods: ['GET']},
        {url: /\/feedback\/open/ig, methods: ['GET']},
        {url: /\/auth\/social\/token/ig, methods: ['GET', 'PUT', 'POST']},
        {url: /\/email\/list/ig, methods: ['POST']},
        {url: /\/on-air\/static/ig, methods: ['GET']},
        {url: /\/on-air\/dynamic/ig, methods: ['GET']},
        {url: /\/socket\.io/ig, methods: ['GET']},
        {url: /\/open/ig, methods: ['GET', 'PUT', 'POST']},
        {url: /\/ppt\//ig, methods: ['GET']},
        {url: /\/facebook\/\w+\/\w+\/html\/votes/ig, methods: ['GET']},
        {url: /\/twitter\/\w+\/\w+\/html\/votes/ig, methods: ['GET']}
      ]
    }));

  app.use(async (req, res, next) => {
    if (req.token && req.token.id) {
      const user = await User.findOne({ where: { id: req.token.id }});

      req.token = req.token || null;

      if (user.revision !== req.token.revision) {
        req.logout();
        return res.sendStatus(401);
      }
    }

    next();
  });

  app.use((req, res, next) => {
    if (!req.token || !req.token.id) {
      req.user = {};
      next();
    } else {
      const userId = req.token.id;
      UserController.userInfo(userId, (err, user) => {
        if (err) return next(err);
        req.user = user;
        next();
      }, false);
    }
  });

  if (env !== 'test') {
    app.use(lusca({
      xframe: 'DENY',
      hsts: {
        maxAge: 31536000, // 1 year, in seconds
        includeSubDomains: true,
        preload: true
      },
      xssProtection: true
    }));

    app.use((req, res, next) => {
      if (req.path.indexOf('/presentation/poll') !== -1 ||
          req.path.indexOf('/play/') !== -1 ||
          req.path.indexOf('/ppt/') !== -1 ||
          req.path.indexOf('/registration/') !== -1) {
        res.removeHeader('X-Frame-Options');
      }
      next();
    });
  }
}

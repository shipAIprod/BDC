import compression from 'compression';
import bodyParser from 'body-parser';
import expressJwt from 'express-jwt';
import lusca from 'lusca';
import cors from 'cors';
import config from './environment';
import * as userLib from '../../src/lib/users';
import BallotError from '../../src/lib/errors/BallotError';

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
  const publicPaths = [
    {url: /\/favicon\.ico/ig, methods: ['GET']},
    {url: /\/play\//ig, methods: ['GET']},
    {url: /\/api\/(?!v1\/).*/i, methods: ['GET', 'POST', 'PUT', 'DELETE']},
    {url: /\/questionAnswer\//ig, methods: ['GET']},
    {url: /\/presentation\/(poll|user|login|custom|qr-code)/ig, methods: ['GET', 'POST', 'PUT']},
    {url: /\/auth\//ig, methods: ['POST', 'GET']},
    {url: /\/admin\/migration/ig, methods: ['GET']},
    {url: /^\/static\//ig, methods: ['GET']},
    {url: /\/users\/?$/ig, methods: ['POST']},
    {url: /\/users\/scheduled\/\d+$/ig, methods: ['DELETE']},
    {url: /\/stripe\//ig, methods: ['POST']},
    {url: /\/plan\//ig, methods: ['GET']},
    {url: /\/poll\/t\//ig, methods: ['GET']},
    {url: /\/poll\/scheduled\/start/ig, methods: ['POST']},
    {url: /\/poll\/scheduled\/stop/ig, methods: ['POST']},
    {url: /\/poll\/scheduled\/report\/\w+$/ig, methods: ['GET']},
    {url: /\/poll\/stopL/ig, methods: ['PUT']},
    {url: /\/poll\/activateL/ig, methods: ['PUT']},
    {url: /\/poll\/activateS/ig, methods: ['PUT']},
    {url: /\/poll\/stopS/ig, methods: ['PUT']},
    {url: /\/poll\/resetS/ig, methods: ['PUT']},
    {url: /\/poll\/\w+\/active/ig, methods: ['GET']},
    {url: /\/poll\/[\w-]+\/active/ig, methods: ['GET']},
    {url: /\/poll\/\w+\/activePollId/ig, methods: ['GET']},
    {url: /\/poll\/\d+$/ig, methods: ['GET']},
    {url: /\/poll\/data/ig, methods: ['GET']},
    {url: /\/poll\/vote\/percentages/ig, methods: ['GET']},
    {url: /\/poll\/vote\/submit/ig, methods: ['POST']},
    {url: /\/registration/ig, methods: ['GET', 'POST']},
    {url: /\/poll\/list\/public/ig, methods: ['GET']},
    {url: /\/password\/\w+\/?$/ig, methods: ['POST']},
    {url: /\/password\/reset\/?$/ig, methods: ['PUT']},
    {url: /\/password\/validate-reset-code\/?$/ig, methods: ['GET']},
    {url: /\/response\/insert\/limits/ig, methods: ['GET']},
    {url: /\/migrate/ig, methods: ['GET']},
    {url: /\/feedback\/open/ig, methods: ['GET']},
    {url: /\/auth\/social\/token/ig, methods: ['GET', 'PUT', 'POST']},
    {url: /\/email\/list/ig, methods: ['POST']},
    {url: /\/on-air\/static/ig, methods: ['GET']},
    {url: /\/on-air\/producer/ig, methods: ['GET']},
    {url: /\/on-air\/t\//ig, methods: ['GET', 'PATCH']},
    {url: /\/on-air\/dynamic/ig, methods: ['GET']},
    {url: /\/socket\.io/ig, methods: ['GET']},
    {url: /\/open/ig, methods: ['GET', 'PUT', 'POST']},
    {url: /\/ppt\//ig, methods: ['GET']},
    {url: /\/facebook\/\w+\/\w+\/html\/votes/ig, methods: ['GET']},
    {url: /\/twitter\/\w+\/\w+\/html\/votes/ig, methods: ['GET']}
  ];
  app.use(expressJwt({secret: config.jwt.secret, requestProperty: 'token'})
  .unless({
    path: publicPaths
  }));

  app.use(async (req, res, next) => {
    try {
      req.user = {};

      if (req.token && req.token.id) {
        req.token.revision = req.token.revision || null;

        const user = await userLib.getOne(req.token.id);

        if (!user || user.revision !== req.token.revision) {
          throw new BallotError({ message: 'invalid revision', id: 'EXPRESS_INVALID_REVISION', statusCode: 401 });
        }

        req.user = user;
      }

      next();
    } catch (err) {
      next(err);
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
          req.path.indexOf('/registration/') !== -1 ||
          req.path.indexOf('/on-air/') !== -1) {
        res.removeHeader('X-Frame-Options');
      }
      next();
    });
  }
}

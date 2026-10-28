import compression from 'compression';
import bodyParser from 'body-parser';
import expressJwt from 'express-jwt';
import lusca from 'lusca';
import cors from 'cors';
import config from './environment';
import * as userLib from '../../src/lib/users';
import BallotError from '../../src/lib/errors/BallotError';
import requestRateMonitor from '../../monitoring/requestRateMonitor';

// Paths exempt from the dashboard JWT check below. Exported so tests can inspect it.
// The /migrate entry was removed on purpose: those data-migration jobs now require
// a JWT, and the routers serving them also require an admin.
export const publicPaths = [
  { url: /\/favicon\.ico/gi, methods: ['GET'] },
  { url: /\/play\//gi, methods: ['GET'] },
  { url: /\/api\/(?!v1\/).*/i, methods: ['GET', 'POST', 'PUT', 'DELETE'] },
  { url: /\/questionAnswer\//gi, methods: ['GET'] },
  { url: /\/presentation\/(poll|user|login|custom|qr-code)/gi, methods: ['GET', 'POST', 'PUT'] },
  { url: /\/auth\//gi, methods: ['POST', 'GET'] },
  { url: /\/admin\/migration/gi, methods: ['GET'] },
  { url: /^\/static\//gi, methods: ['GET'] },
  { url: /\/users\/?$/gi, methods: ['POST'] },
  { url: /\/users\/scheduled\/\d+$/gi, methods: ['DELETE'] },
  { url: /\/stripe\//gi, methods: ['POST'] },
  { url: /\/plan\//gi, methods: ['GET'] },
  { url: /\/poll\/t\//gi, methods: ['GET'] },
  { url: /\/poll\/scheduled\/start/gi, methods: ['POST'] },
  { url: /\/poll\/scheduled\/stop/gi, methods: ['POST'] },
  { url: /\/poll\/scheduled\/report\/\w+$/gi, methods: ['GET'] },
  { url: new RegExp('/poll/scheduled/daily-vote-summary', 'i'), methods: ['GET'] },
  { url: /\/poll\/stopL/gi, methods: ['PUT'] },
  { url: /\/poll\/activateL/gi, methods: ['PUT'] },
  { url: /\/poll\/activateS/gi, methods: ['PUT'] },
  { url: /\/poll\/stopS/gi, methods: ['PUT'] },
  { url: /\/poll\/resetS/gi, methods: ['PUT'] },
  { url: /\/poll\/\w+\/active/gi, methods: ['GET'] },
  { url: /\/poll\/[\w-]+\/active/gi, methods: ['GET'] },
  { url: /\/poll\/\w+\/activePollId/gi, methods: ['GET'] },
  { url: /\/poll\/\d+$/gi, methods: ['GET'] },
  { url: /\/poll\/data/gi, methods: ['GET'] },
  { url: /\/poll\/vote\/percentages/gi, methods: ['GET'] },
  { url: /\/poll\/vote\/submit/gi, methods: ['POST'] },
  { url: /\/registration/gi, methods: ['GET', 'POST'] },
  { url: /\/poll\/list\/public/gi, methods: ['GET'] },
  { url: /\/password\/\w+\/?$/gi, methods: ['POST'] },
  { url: /\/password\/reset\/?$/gi, methods: ['PUT'] },
  { url: /\/password\/validate-reset-code\/?$/gi, methods: ['GET'] },
  { url: /\/response\/insert\/limits/gi, methods: ['GET'] },
  { url: /\/feedback\/open/gi, methods: ['GET'] },
  { url: /\/auth\/social\/token/gi, methods: ['GET', 'PUT', 'POST'] },
  { url: /\/email\/list/gi, methods: ['POST'] },
  { url: /\/on-air\/static/gi, methods: ['GET'] },
  { url: /\/on-air\/producer/gi, methods: ['GET'] },
  { url: /\/on-air\/t\//gi, methods: ['GET', 'PATCH'] },
  { url: /\/on-air\/dynamic/gi, methods: ['GET'] },
  { url: /\/socket\.io/gi, methods: ['GET'] },
  { url: /\/open/gi, methods: ['GET', 'PUT', 'POST'] },
  { url: /\/ppt\//gi, methods: ['GET'] },
];

export default function (app) {
  const env = app.get('env');

  app.use((req, res, next) => {
    // check for AJAX request and turn off caching
    if (req.xhr) res.set('Expires', '-1');
    next();
  });

  app.use(cors());
  app.use(requestRateMonitor());
  app.use(compression());
  app.use(bodyParser.urlencoded({ extended: false }));
  app.use(
    bodyParser.json({
      verify(req, res, buf) {
        const url = req.originalUrl;
        if (url.indexOf('/stripe/event') !== -1) {
          req.rawBody = buf.toString();
        } else {
          req.rawBody = buf;
        }
      },
    }),
  );
  app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    const requestId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Store requestId for use in response
    req.requestId = requestId;

    // Get pathname without query string (works for both /s/ and non-/s/ paths)
    const pathname = req.originalUrl.split('?')[0]; // Remove query string

    // Define JMeter test endpoints to log (works with or without /s/ prefix)
    const jmeterEndpoints = [
      /\/play\/[^\/]+\/data$/i,                                    // GET /play/{accountName}/data (or /s/play/...)
      /\/api\/user\/[^\/]+\/game\/settings/i,                      // GET /api/user/{accountName}/game/settings
      /\/api\/user\/[^\/]+\/poll\/active\/settings/i,              // GET /api/user/{accountName}/poll/active/settings
      /\/api\/poll\/\d+\/results$/i,                               // GET /api/poll/{pollId}/results
      /\/api\/receiveWebVote$/i,                                    // POST /api/receiveWebVote
    ];

    // Check if this is a JMeter test endpoint
    const isJmeterEndpoint = jmeterEndpoints.some((pattern) => pattern.test(pathname));

    // Only log JMeter test endpoints
    if (isJmeterEndpoint) {
      const logData = {
        timestamp,
        requestId,
        method: req.method,
        path: req.originalUrl,
        ip: req.ip
      };

      // Log body for POST requests (helps debug validation issues)
      if (req.method === 'POST' && req.body) {
        logData.body = req.body;
      }

      console.log(`[REQUEST] ${JSON.stringify(logData)}`);

      // Track response
      const startTime = Date.now();
      res.on('finish', () => {
        const duration = Date.now() - startTime;
        console.log(`[RESPONSE] ${new Date().toISOString()} | ${requestId} | ${req.method} ${req.originalUrl} | Status: ${res.statusCode} | Duration: ${duration}ms`);

        // Alert if vote endpoint doesn't return 202
        if (pathname.includes('/api/receiveWebVote') && res.statusCode !== 202 && res.statusCode !== 400) {
          console.error(`[${requestId}] UNEXPECTED STATUS for vote endpoint: ${res.statusCode} (expected 202 or 400)`);
        }
      });
    }

    next();
  });
  app.use(
    expressJwt({ secret: config.jwt.secret, requestProperty: 'token' }).unless({
      path: publicPaths,
    }),
  );

  app.use(async (req, res, next) => {
    try {
      req.user = {};

      if (req.token && req.token.id) {
        req.token.revision = req.token.revision || null;

        const user = await userLib.getOne(req.token.id);

        if (!user || user.revision !== req.token.revision) {
          throw new BallotError({
            message: 'invalid revision',
            id: 'EXPRESS_INVALID_REVISION',
            statusCode: 401,
          });
        }

        req.user = user;
      }

      next();
    } catch (err) {
      next(err);
    }
  });

  if (env !== 'test') {
    app.use(
      lusca({
        xframe: 'DENY',
        hsts: {
          maxAge: 31536000, // 1 year, in seconds
          includeSubDomains: true,
          preload: true,
        },
        xssProtection: true,
      }),
    );

    app.use((req, res, next) => {
      if (
        req.path.indexOf('/presentation/poll') !== -1 ||
        req.path.indexOf('/play/') !== -1 ||
        req.path.indexOf('/ppt/') !== -1 ||
        req.path.indexOf('/registration/') !== -1 ||
        req.path.indexOf('/on-air/') !== -1
      ) {
        res.removeHeader('X-Frame-Options');
      }
      next();
    });
  }
}

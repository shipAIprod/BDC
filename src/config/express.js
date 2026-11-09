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
//
// F1 SECURITY FIX: Changed from catch-all /api/(?!v1/) to explicit allowlist.
// All patterns are anchored with ^ and do not use the 'g' flag (causes lastIndex issues).
// See F1-api-route-inventory-v2.md for the route classification.
//
// IMPORTANT: Routes under /api/v1/ use the full path (e.g. ^\/api\/v1\/auth\/).
// Routes under /api/ (non-v1) use ^\/api\/ prefix.
// Routes at root level use ^\/path.
export const publicPaths = [
  // ===== Static assets =====
  { url: /^\/favicon\.ico$/i, methods: ['GET'] },
  { url: /^\/static\//i, methods: ['GET'] },

  // ===== Play/Presentation (participant views) =====
  { url: /^\/play\//i, methods: ['GET'] },
  { url: /^\/questionAnswer\//i, methods: ['GET'] },
  { url: /^\/presentation\/(poll|user|login|custom|qr-code)/i, methods: ['GET', 'POST', 'PUT'] },
  { url: /^\/registration/i, methods: ['GET', 'POST'] },
  { url: /^\/on-air\/static/i, methods: ['GET'] },
  { url: /^\/on-air\/producer/i, methods: ['GET'] },
  { url: /^\/on-air\/t\//i, methods: ['GET', 'PATCH'] },
  { url: /^\/on-air\/dynamic/i, methods: ['GET'] },
  { url: /^\/socket\.io/i, methods: ['GET'] },
  { url: /^\/ppt\//i, methods: ['GET'] },

  // ===== /api/v1/ routes that must stay public =====

  // Auth (dashboard login, social auth)
  { url: /^\/api\/v1\/auth\//i, methods: ['POST', 'GET'] },
  { url: /^\/api\/v1\/auth\/social\/token$/i, methods: ['GET', 'PUT', 'POST'] },

  // User management (sign-up, scheduled deletion)
  { url: /^\/api\/v1\/users?\/?$/i, methods: ['POST'] },
  { url: /^\/api\/v1\/users\/scheduled\/\d+$/i, methods: ['DELETE'] },

  // Password reset
  { url: /^\/api\/v1\/password\/\w+\/?$/i, methods: ['POST'] },
  { url: /^\/api\/v1\/password\/reset\/?$/i, methods: ['PUT'] },
  { url: /^\/api\/v1\/password\/validate-reset-code\/?$/i, methods: ['GET'] },

  // Registration (sign-up flow, plans, payments)
  { url: /^\/api\/v1\/registration/i, methods: ['GET', 'POST'] },

  // Plans (public read)
  { url: /^\/api\/v1\/plans?\//i, methods: ['GET'] },

  // Stripe webhooks
  { url: /^\/api\/v1\/stripe\//i, methods: ['POST'] },

  // Poll (scheduler routes, public reads)
  { url: /^\/api\/v1\/poll\/t\//i, methods: ['GET'] },
  { url: /^\/api\/v1\/poll\/scheduled\/start$/i, methods: ['POST'] },
  { url: /^\/api\/v1\/poll\/scheduled\/stop$/i, methods: ['POST'] },
  { url: /^\/api\/v1\/poll\/scheduled\/report\/\w+$/i, methods: ['GET'] },
  { url: new RegExp('^/api/v1/poll/scheduled/daily-vote-summary$', 'i'), methods: ['GET'] },
  { url: /^\/api\/v1\/poll\/stopL$/i, methods: ['PUT'] },
  { url: /^\/api\/v1\/poll\/activateL$/i, methods: ['PUT'] },
  { url: /^\/api\/v1\/poll\/activateS$/i, methods: ['PUT'] },
  { url: /^\/api\/v1\/poll\/stopS$/i, methods: ['PUT'] },
  { url: /^\/api\/v1\/poll\/resetS$/i, methods: ['PUT'] },
  { url: /^\/api\/v1\/poll\/[\w-]+\/active$/i, methods: ['GET'] },
  { url: /^\/api\/v1\/poll\/[\w-]+\/activePollId$/i, methods: ['GET'] },
  { url: /^\/api\/v1\/poll\/\d+$/i, methods: ['GET'] },
  { url: /^\/api\/v1\/poll\/data$/i, methods: ['GET'] },
  { url: /^\/api\/v1\/poll\/vote\/percentages$/i, methods: ['GET'] },
  { url: /^\/api\/v1\/poll\/vote\/submit$/i, methods: ['POST'] },
  { url: /^\/api\/v1\/poll\/list\/public/i, methods: ['GET'] },

  // Response limits (public read)
  { url: /^\/api\/v1\/response\/insert\/limits$/i, methods: ['GET'] },

  // Feedback open (public read)
  { url: /^\/api\/v1\/feedback\/open$/i, methods: ['GET'] },

  // Email list (public)
  { url: /^\/api\/v1\/email\/list$/i, methods: ['POST'] },

  // Customer API (uses its own token auth via authoriseWithToken)
  { url: /^\/api\/v1\/open\//i, methods: ['GET', 'PUT', 'POST'] },

  // PPT add-in (public pages)
  { url: /^\/api\/v1\/ppt\//i, methods: ['GET'] },

  // Question/Answer count (public read)
  { url: /^\/api\/v1\/questionAnswer\/count\/[\w-]+$/i, methods: ['GET'] },

  // Event open routes (stream metadata)
  { url: /^\/api\/v1\/event\/open\/[\w-]+\/stream\/[\w-]+\/metadata\/preset\/[\w-]+$/i, methods: ['GET'] },

  // V2 registration (special route)
  { url: /^\/api\/v2\/registration\/signup$/i, methods: ['GET'] },

  // Admin migration page (read-only)
  { url: /^\/admin\/migration$/i, methods: ['GET'] },

  // ===== /api/ non-v1 routes: explicit allowlist (F1 security fix) =====

  // Voting endpoints (public)
  { url: /^\/api\/vote-allowed$/i, methods: ['POST'] },
  { url: /^\/api\/receiveWebVote$/i, methods: ['POST'] },
  { url: /^\/api\/poll\/vote$/i, methods: ['POST'] },

  // Participant authentication
  { url: /^\/api\/user\/signup$/i, methods: ['POST'] },
  { url: /^\/api\/user\/signup\/token$/i, methods: ['POST'] },
  { url: /^\/api\/user\/signin$/i, methods: ['POST'] },
  { url: /^\/api\/user\/signin\/token$/i, methods: ['POST'] },
  { url: /^\/api\/user\/[\w-]+\/signin\/[\w-]+$/i, methods: ['POST'] },

  // Password reset
  { url: /^\/api\/password\/forgot$/i, methods: ['POST'] },
  { url: /^\/api\/password\/reset$/i, methods: ['PUT'] },

  // Feedback and Q&A (participant actions)
  { url: /^\/api\/logWebFeedback$/i, methods: ['POST'] },
  { url: /^\/api\/logAudienceQuestion$/i, methods: ['POST'] },
  { url: /^\/api\/feedback\/[\w-]+\/reply$/i, methods: ['GET'] },
  { url: /^\/api\/feedback\/vote$/i, methods: ['PUT'] },
  { url: /^\/api\/feedbacks\/voted\/[\w-]+$/i, methods: ['GET'] },

  // Poll reads (Play uses these)
  { url: /^\/api\/poll\/active\/[\w-]+$/i, methods: ['GET'] },
  { url: /^\/api\/poll\/\d+\/results$/i, methods: ['GET'] },
  { url: /^\/api\/poll\/\d+\/settings$/i, methods: ['GET'] },
  { url: /^\/api\/poll\/\d+\/features$/i, methods: ['GET'] },
  { url: /^\/api\/poll\/streaming\/[\w-]+\/duration\/\d+$/i, methods: ['GET'] },

  // Poll group reads
  { url: /^\/api\/pollGroup\/\d+\/settings$/i, methods: ['GET'] },
  { url: /^\/api\/pollGroup\/active\/[\w-]+$/i, methods: ['GET'] },
  { url: /^\/api\/user\/[\w-]+\/poll\/active\/settings$/i, methods: ['GET'] },

  // Account public reads
  { url: /^\/api\/public\/qa\/[\w-]+$/i, methods: ['GET'] },
  { url: /^\/api\/user\/[\w-]+\/features$/i, methods: ['GET'] },
  { url: /^\/api\/user\/[\w-]+\/game\/settings$/i, methods: ['GET'] },
  { url: /^\/api\/user\/[\w-]+\/leaderboard$/i, methods: ['GET'] },
  { url: /^\/api\/user\/[\w-]+\/pollgroup\/\d+\/leaderboard$/i, methods: ['GET'] },
  { url: /^\/api\/user\/[\w-]+\/poll\/\d+\/wordcloud$/i, methods: ['GET'] },
  { url: /^\/api\/user\/[\w-]+\/poll\/\d+\/qa$/i, methods: ['GET'] },
  { url: /^\/api\/users\/[\w-]+\/qa\/count$/i, methods: ['GET'] },
  { url: /^\/api\/domains\/trusted$/i, methods: ['GET'] },

  // Chat participant endpoints
  { url: /^\/api\/user\/[\w-]+\/chat\/channels$/i, methods: ['GET'] },
  { url: /^\/api\/user\/[\w-]+\/chat\/settings$/i, methods: ['GET'] },
  { url: /^\/api\/user\/[\w-]+\/chat\/guest$/i, methods: ['POST'] },
  { url: /^\/api\/user\/[\w-]+\/chat\/channel\/[\w-]+\/message\/[\w-]+\/action$/i, methods: ['POST'] },

  // Chat routes called without JWT by the chat app (TODO: add guest token auth in follow-up)
  { url: /^\/api\/user\/[\w-]+\/video\/token$/i, methods: ['GET'] },
  { url: /^\/api\/user\/[\w-]+\/chat\/guests$/i, methods: ['GET'] },
  { url: /^\/api\/user\/[\w-]+\/chat\/guest\/[\w-]+$/i, methods: ['PUT'] },
  { url: /^\/api\/user\/[\w-]+\/chat\/channel\/[\w-]+\/message\/[\w-]+\/action\/[\w-]+$/i, methods: ['DELETE'] },
  { url: /^\/api\/notifications\/chats\/[\w-]+\/channels\/[\w-]+$/i, methods: ['POST'] },

  // Twilio webhooks (public, validated by Twilio signature in handler)
  { url: /^\/api\/receiveSMS$/i, methods: ['POST'] },
  { url: /^\/api\/receiveSMSGatedAccess$/i, methods: ['POST'] },
  { url: /^\/api\/receiveCallGatedAccess$/i, methods: ['POST'] },
  { url: /^\/api\/receiveCall$/i, methods: ['POST'] },

  // MobileCommons webhook (public, needs provider validation - TODO in handler)
  { url: /^\/api\/mobileCommons\/receiveSMS$/i, methods: ['POST'] },

  // WebSocket API Gateway callbacks (public here, restricted by shared secret in handler)
  { url: /^\/api\/websocket\/connect$/i, methods: ['POST'] },
  { url: /^\/api\/websocket\/join$/i, methods: ['POST'] },
  { url: /^\/api\/websocket\/leave$/i, methods: ['POST'] },
  { url: /^\/api\/websocket\/disconnect$/i, methods: ['POST'] },

  // Routes with their own authorizeAppUser/authorizeVoter middleware
  // (bypass global JWT to let route-level auth handle it)
  { url: /^\/api\/user\/[\w-]+\/token$/i, methods: ['GET', 'POST'] },
  { url: /^\/api\/user\/[\w-]+\/token\/[\w-]+$/i, methods: ['DELETE'] },
  { url: /^\/api\/voter$/i, methods: ['GET'] },
  { url: /^\/api\/voter\/rank$/i, methods: ['GET'] },
  { url: /^\/api\/voter\/polls$/i, methods: ['GET'] },
  { url: /^\/api\/voter\/votes$/i, methods: ['GET'] },
  { url: /^\/api\/voter\/vote\/[\w-]+$/i, methods: ['POST'] },
  { url: /^\/api\/voter\/votessummary\/[\w-]+$/i, methods: ['GET'] },
  { url: /^\/api\/poll\/start$/i, methods: ['PUT'] },
  { url: /^\/api\/poll\/\d+\/whitelist-access$/i, methods: ['GET'] },
  { url: /^\/api\/pollgroup\/[\w-]+\/voting-history\/me$/i, methods: ['GET'] },
  { url: /^\/api\/voters$/i, methods: ['GET'] },
  { url: /^\/api\/winner$/i, methods: ['GET'] },
  { url: /^\/api\/open\/qa$/i, methods: ['GET'] },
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

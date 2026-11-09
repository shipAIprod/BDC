/* global describe, it */
import { expect } from '../../test/setup';
import { publicPaths } from './express';

// Helper: test path matching (no 'g' flag to avoid lastIndex issues)
const isPublic = (method, path) =>
  publicPaths.some(({ url, methods }) => methods.includes(method) && url.test(path));

describe('express publicPaths (F1 security fix)', () => {
  // ===== STRUCTURAL TESTS =====

  describe('regex structure', () => {
    it('all entries are anchored with ^', () => {
      publicPaths.forEach(({ url }) => {
        expect(
          url.source.startsWith('^'),
          `${url} should be anchored with ^`,
        ).to.equal(true);
      });
    });

    it('no entries use the global flag (causes lastIndex issues)', () => {
      publicPaths.forEach(({ url }) => {
        expect(
          url.flags.includes('g'),
          `${url} should not have the 'g' flag`,
        ).to.equal(false);
      });
    });
  });

  // ===== /api/v1/ ROUTES (dashboard, scheduler, public reads) =====

  describe('/api/v1/ routes that must stay public', () => {
    describe('dashboard auth', () => {
      it('POST /api/v1/auth/ (login)', () => {
        expect(isPublic('POST', '/api/v1/auth/')).to.equal(true);
      });
      it('GET /api/v1/auth/facebook (OAuth)', () => {
        expect(isPublic('GET', '/api/v1/auth/facebook')).to.equal(true);
      });
      it('GET /api/v1/auth/google (OAuth)', () => {
        expect(isPublic('GET', '/api/v1/auth/google')).to.equal(true);
      });
      it('GET /api/v1/auth/:provider/callback', () => {
        expect(isPublic('GET', '/api/v1/auth/google/callback')).to.equal(true);
      });
      it('POST /api/v1/auth/social/token', () => {
        expect(isPublic('POST', '/api/v1/auth/social/token')).to.equal(true);
      });
      it('POST /api/v1/auth/refresh', () => {
        expect(isPublic('POST', '/api/v1/auth/refresh')).to.equal(true);
      });
    });

    describe('user sign-up', () => {
      it('POST /api/v1/users (create user)', () => {
        expect(isPublic('POST', '/api/v1/users')).to.equal(true);
      });
      it('POST /api/v1/user (create user alternate)', () => {
        expect(isPublic('POST', '/api/v1/user')).to.equal(true);
      });
      it('DELETE /api/v1/users/scheduled/123', () => {
        expect(isPublic('DELETE', '/api/v1/users/scheduled/123')).to.equal(true);
      });
    });

    describe('password reset', () => {
      it('POST /api/v1/password/forgot', () => {
        expect(isPublic('POST', '/api/v1/password/forgot')).to.equal(true);
      });
      it('PUT /api/v1/password/reset', () => {
        expect(isPublic('PUT', '/api/v1/password/reset')).to.equal(true);
      });
      it('GET /api/v1/password/validate-reset-code', () => {
        expect(isPublic('GET', '/api/v1/password/validate-reset-code')).to.equal(true);
      });
    });

    describe('registration flow', () => {
      it('GET /api/v1/registration/signup', () => {
        expect(isPublic('GET', '/api/v1/registration/signup')).to.equal(true);
      });
      it('POST /api/v1/registration/createUser', () => {
        expect(isPublic('POST', '/api/v1/registration/createUser')).to.equal(true);
      });
      it('GET /api/v1/registration/verify', () => {
        expect(isPublic('GET', '/api/v1/registration/verify')).to.equal(true);
      });
      it('GET /api/v1/registration/plans', () => {
        expect(isPublic('GET', '/api/v1/registration/plans')).to.equal(true);
      });
    });

    describe('plans read', () => {
      it('GET /api/v1/plan/all', () => {
        expect(isPublic('GET', '/api/v1/plan/all')).to.equal(true);
      });
      it('GET /api/v1/plans/all', () => {
        expect(isPublic('GET', '/api/v1/plans/all')).to.equal(true);
      });
    });

    describe('Stripe webhooks', () => {
      it('POST /api/v1/stripe/event', () => {
        expect(isPublic('POST', '/api/v1/stripe/event')).to.equal(true);
      });
    });

    describe('scheduler routes', () => {
      it('POST /api/v1/poll/scheduled/start', () => {
        expect(isPublic('POST', '/api/v1/poll/scheduled/start')).to.equal(true);
      });
      it('POST /api/v1/poll/scheduled/stop', () => {
        expect(isPublic('POST', '/api/v1/poll/scheduled/stop')).to.equal(true);
      });
      it('GET /api/v1/poll/scheduled/report/daily', () => {
        expect(isPublic('GET', '/api/v1/poll/scheduled/report/daily')).to.equal(true);
      });
      it('GET /api/v1/poll/scheduled/daily-vote-summary', () => {
        expect(isPublic('GET', '/api/v1/poll/scheduled/daily-vote-summary')).to.equal(true);
      });
    });

    describe('customer API (/api/v1/open/*)', () => {
      it('POST /api/v1/open/poll', () => {
        expect(isPublic('POST', '/api/v1/open/poll')).to.equal(true);
      });
      it('PUT /api/v1/open/poll/stop', () => {
        expect(isPublic('PUT', '/api/v1/open/poll/stop')).to.equal(true);
      });
      it('GET /api/v1/open/poll/list', () => {
        expect(isPublic('GET', '/api/v1/open/poll/list')).to.equal(true);
      });
      it('GET /api/v1/open/feedback', () => {
        expect(isPublic('GET', '/api/v1/open/feedback')).to.equal(true);
      });
    });

    describe('poll public reads', () => {
      it('GET /api/v1/poll/acme/active', () => {
        expect(isPublic('GET', '/api/v1/poll/acme/active')).to.equal(true);
      });
      it('GET /api/v1/poll/123', () => {
        expect(isPublic('GET', '/api/v1/poll/123')).to.equal(true);
      });
      it('GET /api/v1/poll/data', () => {
        expect(isPublic('GET', '/api/v1/poll/data')).to.equal(true);
      });
      it('GET /api/v1/poll/list/public', () => {
        expect(isPublic('GET', '/api/v1/poll/list/public')).to.equal(true);
      });
      it('PUT /api/v1/poll/stopL', () => {
        expect(isPublic('PUT', '/api/v1/poll/stopL')).to.equal(true);
      });
      it('PUT /api/v1/poll/activateL', () => {
        expect(isPublic('PUT', '/api/v1/poll/activateL')).to.equal(true);
      });
    });

    describe('feedback open', () => {
      it('GET /api/v1/feedback/open', () => {
        expect(isPublic('GET', '/api/v1/feedback/open')).to.equal(true);
      });
    });

    describe('response limits', () => {
      it('GET /api/v1/response/insert/limits', () => {
        expect(isPublic('GET', '/api/v1/response/insert/limits')).to.equal(true);
      });
    });

    describe('email list', () => {
      it('POST /api/v1/email/list', () => {
        expect(isPublic('POST', '/api/v1/email/list')).to.equal(true);
      });
    });
  });

  describe('/api/v1/ routes that should NOT be public', () => {
    it('GET /api/v1/migrate/fillUserFeature is NOT public', () => {
      expect(isPublic('GET', '/api/v1/migrate/fillUserFeature')).to.equal(false);
    });
    it('GET /api/v1/migrate/listPhoneNumbers is NOT public', () => {
      expect(isPublic('GET', '/api/v1/migrate/listPhoneNumbers')).to.equal(false);
    });
    it('GET /api/v1/user/123 is NOT public (user data)', () => {
      expect(isPublic('GET', '/api/v1/user/123')).to.equal(false);
    });
    it('PUT /api/v1/user/123 is NOT public (user update)', () => {
      expect(isPublic('PUT', '/api/v1/user/123')).to.equal(false);
    });
    it('GET /api/v1/feedback/unread is NOT public (dashboard only)', () => {
      expect(isPublic('GET', '/api/v1/feedback/unread')).to.equal(false);
    });
    it('POST /api/v1/poll is NOT public (create poll)', () => {
      expect(isPublic('POST', '/api/v1/poll')).to.equal(false);
    });
    it('PUT /api/v1/poll is NOT public (edit poll)', () => {
      expect(isPublic('PUT', '/api/v1/poll')).to.equal(false);
    });
  });

  // ===== /api/ non-v1 ROUTES =====

  describe('/api/ non-v1 voting endpoints are public', () => {
    it('POST /api/vote-allowed', () => {
      expect(isPublic('POST', '/api/vote-allowed')).to.equal(true);
    });
    it('POST /api/receiveWebVote', () => {
      expect(isPublic('POST', '/api/receiveWebVote')).to.equal(true);
    });
    it('POST /api/poll/vote', () => {
      expect(isPublic('POST', '/api/poll/vote')).to.equal(true);
    });
  });

  describe('/api/ participant auth endpoints are public', () => {
    it('POST /api/user/signup', () => {
      expect(isPublic('POST', '/api/user/signup')).to.equal(true);
    });
    it('POST /api/user/signin', () => {
      expect(isPublic('POST', '/api/user/signin')).to.equal(true);
    });
    it('POST /api/user/signin/token', () => {
      expect(isPublic('POST', '/api/user/signin/token')).to.equal(true);
    });
    it('POST /api/user/acme/signin/group1', () => {
      expect(isPublic('POST', '/api/user/acme/signin/group1')).to.equal(true);
    });
  });

  describe('/api/ password reset endpoints are public', () => {
    it('POST /api/password/forgot', () => {
      expect(isPublic('POST', '/api/password/forgot')).to.equal(true);
    });
    it('PUT /api/password/reset', () => {
      expect(isPublic('PUT', '/api/password/reset')).to.equal(true);
    });
  });

  describe('/api/ poll reads are public', () => {
    it('GET /api/poll/active/acme', () => {
      expect(isPublic('GET', '/api/poll/active/acme')).to.equal(true);
    });
    it('GET /api/poll/123/results', () => {
      expect(isPublic('GET', '/api/poll/123/results')).to.equal(true);
    });
    it('GET /api/poll/456/settings', () => {
      expect(isPublic('GET', '/api/poll/456/settings')).to.equal(true);
    });
    it('GET /api/poll/789/features', () => {
      expect(isPublic('GET', '/api/poll/789/features')).to.equal(true);
    });
    it('GET /api/pollGroup/123/settings', () => {
      expect(isPublic('GET', '/api/pollGroup/123/settings')).to.equal(true);
    });
  });

  describe('/api/ account public reads are public', () => {
    it('GET /api/public/qa/acme', () => {
      expect(isPublic('GET', '/api/public/qa/acme')).to.equal(true);
    });
    it('GET /api/user/acme/features', () => {
      expect(isPublic('GET', '/api/user/acme/features')).to.equal(true);
    });
    it('GET /api/user/acme/leaderboard', () => {
      expect(isPublic('GET', '/api/user/acme/leaderboard')).to.equal(true);
    });
    it('GET /api/domains/trusted', () => {
      expect(isPublic('GET', '/api/domains/trusted')).to.equal(true);
    });
  });

  describe('/api/ chat participant endpoints are public', () => {
    it('GET /api/user/acme/chat/channels', () => {
      expect(isPublic('GET', '/api/user/acme/chat/channels')).to.equal(true);
    });
    it('POST /api/user/acme/chat/guest', () => {
      expect(isPublic('POST', '/api/user/acme/chat/guest')).to.equal(true);
    });
    it('POST /api/user/acme/chat/channel/ch1/message/msg1/action', () => {
      expect(isPublic('POST', '/api/user/acme/chat/channel/ch1/message/msg1/action')).to.equal(true);
    });
  });

  describe('/api/ feedback endpoints are public', () => {
    it('POST /api/logWebFeedback', () => {
      expect(isPublic('POST', '/api/logWebFeedback')).to.equal(true);
    });
    it('POST /api/logAudienceQuestion', () => {
      expect(isPublic('POST', '/api/logAudienceQuestion')).to.equal(true);
    });
    it('GET /api/feedback/fb123/reply', () => {
      expect(isPublic('GET', '/api/feedback/fb123/reply')).to.equal(true);
    });
    it('PUT /api/feedback/vote', () => {
      expect(isPublic('PUT', '/api/feedback/vote')).to.equal(true);
    });
  });

  describe('webhooks are public (validated by handler)', () => {
    it('POST /api/receiveSMS', () => {
      expect(isPublic('POST', '/api/receiveSMS')).to.equal(true);
    });
    it('POST /api/receiveSMSGatedAccess', () => {
      expect(isPublic('POST', '/api/receiveSMSGatedAccess')).to.equal(true);
    });
    it('POST /api/receiveCall', () => {
      expect(isPublic('POST', '/api/receiveCall')).to.equal(true);
    });
    it('POST /api/mobileCommons/receiveSMS', () => {
      expect(isPublic('POST', '/api/mobileCommons/receiveSMS')).to.equal(true);
    });
  });

  describe('WebSocket API Gateway callbacks are public (restricted by shared secret)', () => {
    it('POST /api/websocket/connect', () => {
      expect(isPublic('POST', '/api/websocket/connect')).to.equal(true);
    });
    it('POST /api/websocket/join', () => {
      expect(isPublic('POST', '/api/websocket/join')).to.equal(true);
    });
    it('POST /api/websocket/leave', () => {
      expect(isPublic('POST', '/api/websocket/leave')).to.equal(true);
    });
    it('POST /api/websocket/disconnect', () => {
      expect(isPublic('POST', '/api/websocket/disconnect')).to.equal(true);
    });
  });

  // ===== CHAT ROUTES CALLED WITHOUT JWT (kept public per brief) =====

  describe('chat routes called without JWT by chat app (TODO: add guest token in follow-up)', () => {
    it('GET /api/user/acme/video/token is public (chat app needs it)', () => {
      expect(isPublic('GET', '/api/user/acme/video/token')).to.equal(true);
    });
    it('GET /api/user/acme/chat/guests is public (chat app needs it)', () => {
      expect(isPublic('GET', '/api/user/acme/chat/guests')).to.equal(true);
    });
    it('PUT /api/user/acme/chat/guest/g123 is public (chat app needs it)', () => {
      expect(isPublic('PUT', '/api/user/acme/chat/guest/g123')).to.equal(true);
    });
    it('DELETE /api/user/acme/chat/channel/ch1/message/msg1/action/act1 is public (chat app needs it)', () => {
      expect(isPublic('DELETE', '/api/user/acme/chat/channel/ch1/message/msg1/action/act1')).to.equal(true);
    });
    it('POST /api/notifications/chats/1/channels/2 is public (chat app needs it)', () => {
      expect(isPublic('POST', '/api/notifications/chats/1/channels/2')).to.equal(true);
    });
  });

  // ===== ROUTES WITH ROUTE-LEVEL AUTH =====

  describe('routes with route-level auth bypass global JWT (in publicPaths, auth handled by handler)', () => {
    it('GET /api/user/acme/token is in publicPaths (auth by authorizeAppUser)', () => {
      expect(isPublic('GET', '/api/user/acme/token')).to.equal(true);
    });
    it('GET /api/voter is in publicPaths (auth by authorizeVoter)', () => {
      expect(isPublic('GET', '/api/voter')).to.equal(true);
    });
    it('GET /api/voters is in publicPaths (auth by authorizeAppUser)', () => {
      expect(isPublic('GET', '/api/voters')).to.equal(true);
    });
  });

  // ===== PROTECTED ROUTES (F1 security fix) =====

  describe('dangerous /api/ non-v1 endpoints require auth (F1 security fix)', () => {
    it('GET /api/user/email/test@test.com/userId is NOT public', () => {
      expect(isPublic('GET', '/api/user/email/test@test.com/userId')).to.equal(false);
    });
    it('POST /api/websocket/broadcast is NOT public', () => {
      expect(isPublic('POST', '/api/websocket/broadcast')).to.equal(false);
    });
    it('POST /api/websocket/messages is NOT public', () => {
      expect(isPublic('POST', '/api/websocket/messages')).to.equal(false);
    });
    it('GET /api/voter/externalToken/abc123 is NOT public', () => {
      expect(isPublic('GET', '/api/voter/externalToken/abc123')).to.equal(false);
    });
    it('GET /api/user/acme/voter/123/qa is NOT public', () => {
      expect(isPublic('GET', '/api/user/acme/voter/123/qa')).to.equal(false);
    });
    it('POST /api/poll/process-vote is NOT public', () => {
      expect(isPublic('POST', '/api/poll/process-vote')).to.equal(false);
    });
    it('POST /api/feedback/reply is NOT public', () => {
      expect(isPublic('POST', '/api/feedback/reply')).to.equal(false);
    });
  });

  describe('deleted routes should not exist in allowlist', () => {
    it('POST /api/sendSMS is NOT public (route deleted)', () => {
      expect(isPublic('POST', '/api/sendSMS')).to.equal(false);
    });
    it('GET /api/test-db is NOT public (route deleted)', () => {
      expect(isPublic('GET', '/api/test-db')).to.equal(false);
    });
  });

  // ===== EDGE CASES =====

  describe('paths containing api/ deeper in URL are not public', () => {
    it('/some/path/api/user/signup is NOT public', () => {
      expect(isPublic('POST', '/some/path/api/user/signup')).to.equal(false);
    });
    it('/app/api/receiveWebVote is NOT public', () => {
      expect(isPublic('POST', '/app/api/receiveWebVote')).to.equal(false);
    });
    it('/x/api/poll/vote is NOT public', () => {
      expect(isPublic('POST', '/x/api/poll/vote')).to.equal(false);
    });
  });

  describe('method restrictions are enforced', () => {
    it('GET /api/vote-allowed is NOT public (only POST allowed)', () => {
      expect(isPublic('GET', '/api/vote-allowed')).to.equal(false);
    });
    it('DELETE /api/user/signup is NOT public', () => {
      expect(isPublic('DELETE', '/api/user/signup')).to.equal(false);
    });
    it('PUT /api/receiveWebVote is NOT public (only POST allowed)', () => {
      expect(isPublic('PUT', '/api/receiveWebVote')).to.equal(false);
    });
  });

  // ===== NON-API ROUTES =====

  describe('non-API routes at root level', () => {
    it('GET /play/acme/data', () => {
      expect(isPublic('GET', '/play/acme/data')).to.equal(true);
    });
    it('GET /presentation/poll', () => {
      expect(isPublic('GET', '/presentation/poll')).to.equal(true);
    });
    it('GET /questionAnswer/acme', () => {
      expect(isPublic('GET', '/questionAnswer/acme')).to.equal(true);
    });
    it('GET /on-air/static', () => {
      expect(isPublic('GET', '/on-air/static')).to.equal(true);
    });
    it('GET /on-air/dynamic', () => {
      expect(isPublic('GET', '/on-air/dynamic')).to.equal(true);
    });
    it('GET /registration/signup', () => {
      expect(isPublic('GET', '/registration/signup')).to.equal(true);
    });
    it('GET /static/js/app.js', () => {
      expect(isPublic('GET', '/static/js/app.js')).to.equal(true);
    });
    it('GET /admin/migration', () => {
      expect(isPublic('GET', '/admin/migration')).to.equal(true);
    });
    it('GET /ppt/main', () => {
      expect(isPublic('GET', '/ppt/main')).to.equal(true);
    });
  });

  // ===== MIGRATION ROUTES =====

  describe('migration routes', () => {
    it('has no /migrate entry', () => {
      const migrateEntries = publicPaths.filter(({ url }) => /migrate/i.test(url.source));
      expect(migrateEntries).to.deep.equal([]);
    });

    it('no longer exempts any migration route from the JWT check', () => {
      [
        '/api/v1/migrate/fillUserFeature',
        '/api/v1/migrate/listPhoneNumbers',
        '/api/v1/response/migrate/plan',
      ].forEach((path) => {
        expect(isPublic('GET', path), path).to.equal(false);
      });
    });

    it('keeps /admin/migration as public (read-only view)', () => {
      expect(isPublic('GET', '/admin/migration')).to.equal(true);
    });
  });
});

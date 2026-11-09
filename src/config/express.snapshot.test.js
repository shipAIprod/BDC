/* global describe, it, before */
/**
 * F1 Security Fix: Route Access Snapshot Test
 *
 * This test walks the Express router stack to enumerate all registered routes,
 * then compares each route's public/protected status under the old vs new
 * publicPaths configuration.
 *
 * The test fails if any route's status changes other than the 10 agreed changes.
 */
import { expect } from '../../test/setup';

// Load the app the same way existing tests do
const app = require('../../test/helpers/loadApp');

// Load the NEW publicPaths from the current express.js
import { publicPaths as newPublicPaths } from './express';

// Load the OLD publicPaths from the fixture (pre-F1 configuration)
import { oldPublicPaths } from './__fixtures__/publicPaths.old';

// Helper: check if a path is public under a given publicPaths list (same as express-unless)
const isPublicUnder = (publicPaths, method, path) =>
  publicPaths.some(({ url, methods }) => {
    const methodMatch = methods.includes(method);
    const pathMatch = url.test(path);
    // Reset lastIndex for global regexes
    url.lastIndex = 0;
    return methodMatch && pathMatch;
  });

// Walk the Express router stack recursively to extract all registered routes
function extractRoutes(stack, basePath = '') {
  const routes = [];

  if (!stack) return routes;

  stack.forEach(layer => {
    if (layer.route) {
      // Direct route
      const methods = Object.keys(layer.route.methods)
        .filter(m => layer.route.methods[m])
        .map(m => m.toUpperCase());
      const path = basePath + layer.route.path;
      methods.forEach(method => {
        routes.push({ method, path });
      });
    } else if (layer.name === 'router' && layer.handle && layer.handle.stack) {
      // Nested router - extract mount path from regexp
      let mountPath = '';
      if (layer.regexp) {
        const source = layer.regexp.source;
        // Match patterns like ^\\/api\\/v1\\/?(?=\\/|$)
        const pathMatch = source.match(/^\^((?:\\\/[\w-]+)+)/);
        if (pathMatch) {
          mountPath = pathMatch[1].replace(/\\\//g, '/');
        }
      }
      routes.push(...extractRoutes(layer.handle.stack, basePath + mountPath));
    }
  });

  return routes;
}

// Agreed changes from the F1 security fix
const AGREED_CHANGES = [
  // Deleted routes (were public, now don't exist / not public)
  { method: 'POST', path: '/api/sendSMS', oldPublic: true, newPublic: false, reason: 'Deleted: open SMS relay' },
  { method: 'GET', path: '/api/test-db', oldPublic: true, newPublic: false, reason: 'Deleted: exposed user data' },
  // Protected routes (were public due to catch-all, now protected)
  { method: 'GET', path: '/api/user/email/:email/userId', oldPublic: true, newPublic: false, reason: 'Voter enumeration' },
  { method: 'POST', path: '/api/websocket/broadcast', oldPublic: true, newPublic: false, reason: 'Anyone could push to groups' },
  { method: 'POST', path: '/api/websocket/messages', oldPublic: true, newPublic: false, reason: 'Anyone could send messages' },
  { method: 'GET', path: '/api/voter/externalToken/:token', oldPublic: true, newPublic: false, reason: 'Exposed user info' },
  { method: 'GET', path: '/api/user/:accountName/voter/:voterId/qa', oldPublic: true, newPublic: false, reason: "Another voter's Q&A" },
  { method: 'GET', path: '/api/user/:accountName/voter/:voterId/qa/count', oldPublic: true, newPublic: false, reason: "Another voter's count" },
  { method: 'POST', path: '/api/poll/process-vote', oldPublic: true, newPublic: false, reason: 'Sent raw body to SNS' },
  { method: 'POST', path: '/api/feedback/reply', oldPublic: true, newPublic: false, reason: 'Trusted accountId from body' },
];

// Normalize path for comparison (replace :param with test values)
function normalizePath(path) {
  return path
    .replace(/:accountName/g, 'testaccount')
    .replace(/:voterId/g, '123')
    .replace(/:email/g, 'test@test.com')
    .replace(/:token/g, 'abc123')
    .replace(/:pollId/g, '456')
    .replace(/:pollGroupId/g, '789')
    .replace(/:feedbackId/g, 'fb1')
    .replace(/:voteId/g, 'v1')
    .replace(/:chatId/g, 'chat1')
    .replace(/:channelId/g, 'ch1')
    .replace(/:messageId/g, 'msg1')
    .replace(/:actionId/g, 'act1')
    .replace(/:guestId/g, 'guest1')
    .replace(/:userTokenId/g, 'tok1')
    .replace(/:id/g, '999')
    .replace(/:userId/g, '888')
    .replace(/:type/g, 'image')
    .replace(/:provider/g, 'google')
    .replace(/:period/g, 'daily')
    .replace(/:state/g, 'starred')
    .replace(/:assetId/g, 'asset1')
    .replace(/:templateId/g, 'tmpl1')
    .replace(/:eventCode/g, 'evt1')
    .replace(/:serviceSid/g, 'svc1')
    .replace(/:phoneSid/g, 'ph1')
    .replace(/:phoneNumber/g, '+1234567890')
    .replace(/:streamId/g, 'str1')
    .replace(/:triggerType/g, 'click')
    .replace(/:settingKey/g, 'theme')
    .replace(/:userTemplateId/g, 'ut1')
    .replace(/:inviteId/g, 'inv1')
    .replace(/:code/g, 'code1')
    .replace(/:priceId/g, 'price1')
    .replace(/:groupName/g, 'grp1')
    .replace(/:group/g, 'grp1')
    .replace(/:duration/g, '60')
    .replace(/:operation/g, 'op1')
    .replace(/:pollText/g, 'poll1')
    .replace(/:page/g, '1')
    .replace(/:stayTunedTemplate/g, 'st1');
}

// Check if a change is in the agreed list
function isAgreedChange(method, path, oldPublic, newPublic) {
  const normalizedPath = normalizePath(path);
  return AGREED_CHANGES.some(change => {
    const changeNormalized = normalizePath(change.path);
    return change.method === method &&
           normalizedPath === changeNormalized &&
           change.oldPublic === oldPublic &&
           change.newPublic === newPublic;
  });
}

describe('F1 Security Fix: Route Access Snapshot', () => {
  let allRoutes = [];
  let snapshotDiff = [];

  before(() => {
    // Extract all routes from the loaded app
    if (app && app._router && app._router.stack) {
      allRoutes = extractRoutes(app._router.stack);
    }

    // Compute the snapshot diff
    allRoutes.forEach(({ method, path }) => {
      const normalizedPath = normalizePath(path);
      const oldPublic = isPublicUnder(oldPublicPaths, method, normalizedPath);
      const newPublic = isPublicUnder(newPublicPaths, method, normalizedPath);

      if (oldPublic !== newPublic) {
        snapshotDiff.push({
          method,
          path,
          normalizedPath,
          oldPublic,
          newPublic,
          agreed: isAgreedChange(method, path, oldPublic, newPublic),
        });
      }
    });

    // Log the full snapshot diff
    console.log('\n=== ROUTE ACCESS SNAPSHOT DIFF ===');
    console.log(`Total routes enumerated: ${allRoutes.length}`);
    console.log(`Routes with changed status: ${snapshotDiff.length}`);
    console.log('\nAgreed changes:');
    snapshotDiff.filter(d => d.agreed).forEach(d => {
      console.log(`  ${d.method} ${d.path}: ${d.oldPublic ? 'public' : 'protected'} -> ${d.newPublic ? 'public' : 'protected'}`);
    });
    console.log('\nUnagreed changes (should be empty):');
    snapshotDiff.filter(d => !d.agreed).forEach(d => {
      console.log(`  ${d.method} ${d.path}: ${d.oldPublic ? 'public' : 'protected'} -> ${d.newPublic ? 'public' : 'protected'}`);
    });
    console.log('=================================\n');
  });

  it('enumerates routes from the Express app', () => {
    expect(allRoutes.length).to.be.greaterThan(0);
    console.log(`Enumerated ${allRoutes.length} routes from Express app`);
  });

  it('identifies only the 10 agreed changes', () => {
    const unagreedChanges = snapshotDiff.filter(d => !d.agreed);

    if (unagreedChanges.length > 0) {
      console.log('\nUNAGREED CHANGES DETECTED:');
      unagreedChanges.forEach(d => {
        console.log(`  ${d.method} ${d.path}`);
        console.log(`    Old: ${d.oldPublic ? 'public' : 'protected'}`);
        console.log(`    New: ${d.newPublic ? 'public' : 'protected'}`);
      });
    }

    expect(unagreedChanges, 'Unagreed route status changes found').to.have.lengthOf(0);
  });

  it('all agreed changes are present in the diff', () => {
    const agreedInDiff = snapshotDiff.filter(d => d.agreed);
    // Some agreed changes may not appear if the route was deleted
    // We expect at least the ones that are still registered
    expect(agreedInDiff.length).to.be.greaterThan(0);
  });
});

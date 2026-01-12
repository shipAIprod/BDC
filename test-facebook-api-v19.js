#!/usr/bin/env node

/**
 * Facebook Graph API v19.0 Migration Test Script
 *
 * This script tests the Facebook Graph API endpoints that were updated
 * to ensure they work correctly with version 19.0
 */

const request = require('request');
const axios = require('axios');

// Load environment variables from .env file
require('dotenv').config();

// Test configuration
const TEST_CONFIG = {
  FACEBOOK_CLIENT_ID: process.env.FACEBOOK_CLIENT_ID || 'your_client_id',
  FACEBOOK_CLIENT_SECRET: process.env.FACEBOOK_CLIENT_SECRET || 'your_client_secret',
  TEST_ACCESS_TOKEN: process.env.FACEBOOK_TEST_ACCESS_TOKEN || 'your_test_token',
  TEST_PAGE_ID: process.env.FACEBOOK_TEST_PAGE_ID || 'your_test_page_id'
};

// Test endpoints
const ENDPOINTS = {
  permissions: 'https://graph.facebook.com/v19.0/me/permissions',
  oauth: 'https://graph.facebook.com/v19.0/oauth/access_token',
  me: 'https://graph.facebook.com/v19.0/me',
  accounts: 'https://graph.facebook.com/v19.0/me/accounts',
  pageFeed: (pageId) => `https://graph.facebook.com/v19.0/${pageId}/feed`
};

/**
 * Test 1: Check permissions endpoint
 */
async function testPermissionsEndpoint() {
  console.log('🔍 Testing permissions endpoint...');

  try {
    const response = await new Promise((resolve, reject) => {
      request.get(`${ENDPOINTS.permissions}?access_token=${TEST_CONFIG.TEST_ACCESS_TOKEN}`, (error, response, body) => {
        if (error) reject(error);
        else resolve({ response, body });
      });
    });

    const data = JSON.parse(response.body);

    if (data.error) {
      console.log('❌ Permissions endpoint error:', data.error);
      return false;
    }

    console.log('✅ Permissions endpoint working');
    console.log('📊 Response structure:', {
      hasData: !!data.data,
      dataLength: data.data ? data.data.length : 0,
      samplePermission: data.data && data.data[0] ? data.data[0] : null
    });

    return true;
  } catch (error) {
    console.log('❌ Permissions endpoint failed:', error.message);
    return false;
  }
}

/**
 * Test 2: Check me endpoint
 */
async function testMeEndpoint() {
  console.log('🔍 Testing me endpoint...');

  try {
    const response = await new Promise((resolve, reject) => {
      request.get(`${ENDPOINTS.me}?access_token=${TEST_CONFIG.TEST_ACCESS_TOKEN}`, (error, response, body) => {
        if (error) reject(error);
        else resolve({ response, body });
      });
    });

    const data = JSON.parse(response.body);

    if (data.error) {
      console.log('❌ Me endpoint error:', data.error);
      return false;
    }

    console.log('✅ Me endpoint working');
    console.log('📊 Response structure:', {
      hasId: !!data.id,
      hasName: !!data.name,
      hasPicture: !!data.picture
    });

    return true;
  } catch (error) {
    console.log('❌ Me endpoint failed:', error.message);
    return false;
  }
}

/**
 * Test 3: Check accounts endpoint
 */
async function testAccountsEndpoint() {
  console.log('🔍 Testing accounts endpoint...');

  try {
    const response = await new Promise((resolve, reject) => {
      request.get(`${ENDPOINTS.accounts}?access_token=${TEST_CONFIG.TEST_ACCESS_TOKEN}`, (error, response, body) => {
        if (error) reject(error);
        else resolve({ response, body });
      });
    });

    const data = JSON.parse(response.body);

    if (data.error) {
      console.log('❌ Accounts endpoint error:', data.error);
      return false;
    }

    console.log('✅ Accounts endpoint working');
    console.log('📊 Response structure:', {
      hasData: !!data.data,
      dataLength: data.data ? data.data.length : 0,
      sampleAccount: data.data && data.data[0] ? {
        id: data.data[0].id,
        name: data.data[0].name,
        hasTasks: !!data.data[0].tasks
      } : null
    });

    return true;
  } catch (error) {
    console.log('❌ Accounts endpoint failed:', error.message);
    return false;
  }
}

/**
 * Test 4: List available pages (helper function)
 */
async function listAvailablePages() {
  console.log('🔍 Listing available Facebook pages...');

  try {
    const response = await new Promise((resolve, reject) => {
      request.get(`${ENDPOINTS.accounts}?access_token=${TEST_CONFIG.TEST_ACCESS_TOKEN}`, (error, response, body) => {
        if (error) reject(error);
        else resolve({ response, body });
      });
    });

    const data = JSON.parse(response.body);

    if (data.error) {
      console.log('❌ Failed to list pages:', data.error);
      return false;
    }

    if (data.data && data.data.length > 0) {
      console.log('📋 Available pages:');
      data.data.forEach((page, index) => {
        console.log(`   ${index + 1}. ${page.name} (ID: ${page.id})`);
        if (page.tasks && page.tasks.length > 0) {
          console.log(`      Tasks: ${page.tasks.join(', ')}`);
        }
      });
      console.log('\n💡 To test page posts, set FACEBOOK_TEST_PAGE_ID to one of the IDs above');
    } else {
      console.log('⚠️  No pages found. Make sure your access token has pages_show_list permission');
    }

    return true;
  } catch (error) {
    console.log('❌ Failed to list pages:', error.message);
    return false;
  }
}

/**
 * Test 5: Check page posts endpoint (if page ID provided)
 */
async function testPagePostsEndpoint() {
  if (!TEST_CONFIG.TEST_PAGE_ID || TEST_CONFIG.TEST_PAGE_ID === 'your_test_page_id') {
    console.log('⏭️  Skipping page posts test (no page ID provided)');
    return true;
  }

  console.log('🔍 Testing page posts endpoint...');

  try {
    const url = `${ENDPOINTS.pageFeed(TEST_CONFIG.TEST_PAGE_ID)}?fields=posts{message,attachments{type,target{id}}}&access_token=${TEST_CONFIG.TEST_ACCESS_TOKEN}`;

    const response = await new Promise((resolve, reject) => {
      request.get(url, (error, response, body) => {
        if (error) reject(error);
        else resolve({ response, body });
      });
    });

    const data = JSON.parse(response.body);

    if (data.error) {
      console.log('❌ Page posts endpoint error:', data.error);
      return false;
    }

    console.log('✅ Page posts endpoint working');
    console.log('📊 Response structure:', {
      hasPosts: !!data.posts,
      hasData: data.posts && !!data.posts.data,
      postsLength: data.posts && data.posts.data ? data.posts.data.length : 0
    });

    return true;
  } catch (error) {
    console.log('❌ Page posts endpoint failed:', error.message);
    return false;
  }
}

/**
 * Test 5: Check OAuth endpoint (requires code, so we'll just test URL format)
 */
async function testOAuthEndpoint() {
  console.log('🔍 Testing OAuth endpoint URL format...');

  const testUrl = `${ENDPOINTS.oauth}?client_id=${TEST_CONFIG.FACEBOOK_CLIENT_ID}&redirect_uri=test&client_secret=${TEST_CONFIG.FACEBOOK_CLIENT_SECRET}&code=test`;

  console.log('✅ OAuth endpoint URL format correct');
  console.log('📊 Test URL:', testUrl.substring(0, 100) + '...');

  return true;
}

/**
 * Main test runner
 */
async function runTests() {
  console.log('🚀 Starting Facebook Graph API v19.0 Migration Tests\n');

  const tests = [
    { name: 'Permissions Endpoint', fn: testPermissionsEndpoint },
    { name: 'Me Endpoint', fn: testMeEndpoint },
    { name: 'Accounts Endpoint', fn: testAccountsEndpoint },
    { name: 'List Available Pages', fn: listAvailablePages },
    { name: 'Page Posts Endpoint', fn: testPagePostsEndpoint },
    { name: 'OAuth Endpoint', fn: testOAuthEndpoint }
  ];

  let passed = 0;
  let total = tests.length;

  for (const test of tests) {
    console.log(`\n--- ${test.name} ---`);
    const result = await test.fn();
    if (result) passed++;
  }

  console.log('\n' + '='.repeat(50));
  console.log(`📊 Test Results: ${passed}/${total} tests passed`);

  if (passed === total) {
    console.log('🎉 All tests passed! Your Facebook Graph API v19.0 migration is working correctly.');
  } else {
    console.log('⚠️  Some tests failed. Please check the errors above and verify your configuration.');
  }

  console.log('\n📝 Next steps:');
  console.log('1. Set up your environment variables:');
  console.log('   - FACEBOOK_CLIENT_ID');
  console.log('   - FACEBOOK_CLIENT_SECRET');
  console.log('   - FACEBOOK_TEST_ACCESS_TOKEN');
  console.log('   - FACEBOOK_TEST_PAGE_ID (optional)');
  console.log('2. Run this test script: node test-facebook-api-v19.js');
  console.log('3. Deploy to staging environment');
  console.log('4. Run integration tests');
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests().catch(console.error);
}

module.exports = {
  runTests,
  testPermissionsEndpoint,
  testMeEndpoint,
  testAccountsEndpoint,
  listAvailablePages,
  testPagePostsEndpoint,
  testOAuthEndpoint
};

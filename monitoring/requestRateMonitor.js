/**
 * Enhanced Request Rate Monitor with CloudWatch Integration
 * Tracks request rates and automatically publishes to CloudWatch
 *
 * Usage in src/config/express.js:
 * import requestRateMonitor from '../monitoring/requestRateMonitor';
 * app.use(requestRateMonitor);
 */

import cloudWatchMetrics from './cloudwatch_metrics';
import os from 'os';

const requestRateMonitor = () => {
  const stats = {
    totalRequests: 0,
    requestsByMethod: {},
    requestsByEndpoint: {},
    requestsPerSecond: 0,
    errors: 0,
    startTime: Date.now(),
    lastMinuteRequests: [],
    responseTimes: [],
    lastCloudWatchPublish: Date.now(),
  };

  // Calculate requests per second
  setInterval(() => {
    const now = Date.now();
    // Keep only requests from last 60 seconds
    stats.lastMinuteRequests = stats.lastMinuteRequests.filter(
      (timestamp) => now - timestamp < 60000
    );
    stats.requestsPerSecond = stats.lastMinuteRequests.length / 60;
  }, 1000);

  // Publish metrics to CloudWatch every 30 seconds
  setInterval(async () => {
    try {
      const now = Date.now();
      const timeSinceLastPublish = now - stats.lastCloudWatchPublish;

      // Only publish if it's been at least 30 seconds
      if (timeSinceLastPublish < 30000) return;

      // Calculate average response time
      const avgResponseTime = stats.responseTimes.length > 0
        ? stats.responseTimes.reduce((a, b) => a + b, 0) / stats.responseTimes.length
        : 0;

      // Publish request rate
      await cloudWatchMetrics.recordRequestRate(stats.requestsPerSecond);

      // Publish average response time (always publish, even if 0)
      await cloudWatchMetrics.recordResponseTime(avgResponseTime);

      // Publish error count (errors per minute)
      const errorsPerMinute = stats.errors / ((now - stats.startTime) / 60000);
      await cloudWatchMetrics.recordErrorRate(errorsPerMinute);

      // Get system metrics from PM2 (if available) or OS
      const totalMemory = os.totalmem() / 1024 / 1024; // MB
      const freeMemory = os.freemem() / 1024 / 1024; // MB
      const usedMemory = totalMemory - freeMemory;

      // CPU usage (simplified - for accurate CPU, use PM2 metrics)
      const loadAvg = os.loadavg()[0];
      const cpuPercent = Math.min(100, (loadAvg / os.cpus().length) * 100);

      // Publish system metrics
      await cloudWatchMetrics.recordSystemMetrics(cpuPercent, usedMemory);

      stats.lastCloudWatchPublish = now;
      stats.responseTimes = []; // Reset response times array

      if (process.env.LOG_VERBOSE === '1' || process.env.LOG_VERBOSE === 'true') {
        console.log(`[CloudWatch] Published metrics - RPS: ${stats.requestsPerSecond.toFixed(2)}, ResponseTime: ${avgResponseTime.toFixed(0)}ms, Errors: ${errorsPerMinute.toFixed(2)}/min`);
      }
    } catch (error) {
      console.error('[CloudWatch] Error publishing metrics:', error.message);
    }
  }, 30000); // Check every 30 seconds

  // Log stats every 10 seconds (for console monitoring)
  const logVerbose = () => process.env.LOG_VERBOSE === '1' || process.env.LOG_VERBOSE === 'true';
  setInterval(() => {
    if (!logVerbose()) return;
    const uptime = Math.floor((Date.now() - stats.startTime) / 1000);
    const avgResponseTime = stats.responseTimes.length > 0
      ? stats.responseTimes.reduce((a, b) => a + b, 0) / stats.responseTimes.length
      : 0;

    console.log('\n=== Request Rate Statistics ===');
    console.log(`Total Requests: ${stats.totalRequests}`);
    console.log(`Requests/Second: ${stats.requestsPerSecond.toFixed(2)}`);
    console.log(`Avg Response Time: ${avgResponseTime.toFixed(0)}ms`);
    console.log(`Errors: ${stats.errors}`);
    console.log(`Uptime: ${uptime}s`);
    console.log(`Requests by Method:`, stats.requestsByMethod);
    console.log('Top 5 Endpoints:');
    Object.entries(stats.requestsByEndpoint)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .forEach(([endpoint, count]) => {
        console.log(`  ${endpoint}: ${count}`);
      });
    console.log('=============================\n');
  }, 10000);

  // Expose stats endpoint
  const middleware = (req, res, next) => {
    const startTime = Date.now();

    // Track request
    stats.totalRequests++;
    stats.lastMinuteRequests.push(Date.now());

    // Track by method
    const method = req.method;
    stats.requestsByMethod[method] = (stats.requestsByMethod[method] || 0) + 1;

    // Track by endpoint
    const endpoint = req.path.split('?')[0]; // Remove query params
    stats.requestsByEndpoint[endpoint] = (stats.requestsByEndpoint[endpoint] || 0) + 1;

    // Track response
    res.on('finish', () => {
      const duration = Date.now() - startTime;
      stats.responseTimes.push(duration);

      // Keep only last 1000 response times to avoid memory issues
      if (stats.responseTimes.length > 1000) {
        stats.responseTimes = stats.responseTimes.slice(-1000);
      }

      if (res.statusCode >= 400) {
        stats.errors++;
      }
    });

    // Expose stats endpoint
    if (req.path === '/monitoring/stats' && req.method === 'GET') {
      const avgResponseTime = stats.responseTimes.length > 0
        ? stats.responseTimes.reduce((a, b) => a + b, 0) / stats.responseTimes.length
        : 0;

      return res.json({
        totalRequests: stats.totalRequests,
        requestsPerSecond: stats.requestsPerSecond,
        avgResponseTime: avgResponseTime,
        errors: stats.errors,
        errorRate: stats.totalRequests > 0 ? (stats.errors / stats.totalRequests * 100).toFixed(2) : 0,
        uptime: Math.floor((Date.now() - stats.startTime) / 1000),
        requestsByMethod: stats.requestsByMethod,
        topEndpoints: Object.entries(stats.requestsByEndpoint)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 10)
          .reduce((acc, [endpoint, count]) => {
            acc[endpoint] = count;
            return acc;
          }, {}),
        cloudWatchEnabled: true,
        lastCloudWatchPublish: stats.lastCloudWatchPublish,
      });
    }

    next();
  };

  return middleware;
};

export default requestRateMonitor;


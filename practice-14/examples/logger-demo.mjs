import {createLogger} from '../src/logger.js';
const logger=createLogger({level:'debug'});
logger.info('http_request',{requestId:'example-request-id',method:'GET',path:'/api/health',status:200,durationMs:3.7,uptimeSeconds:Math.round(process.uptime()),memory:process.memoryUsage().rss});
logger.warn('redaction_demo',{password:'invisible',nested:{Authorization:'secret'}});
console.log('Structured logger module demonstration; endpoint/containers were not started.');

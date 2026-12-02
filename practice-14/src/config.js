export function readConfig(env = process.env) {
  const connectionString = env.DATABASE_URL?.trim();
  if (!connectionString || connectionString.includes('CHANGE_ME') || connectionString.includes('REPLACE_ME'))
    throw new Error('DATABASE_URL must be configured');
  const portText = String(env.API_PORT ?? env.PORT ?? '5505');
  if (!/^(?:[1-9]\d*)$/.test(portText)) throw new Error('Invalid API_PORT');
  const port = Number(portText);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('API_PORT outside 1024..65535');
  const host = env.API_HOST ?? '127.0.0.1';
  if (typeof host !== 'string' || !host || /\s/.test(host) || host.length > 255) throw new Error('Invalid API_HOST');
  const debug = env.ENABLE_DEBUG_RESET ?? 'false';
  if (!['true','false'].includes(debug)) throw new Error('ENABLE_DEBUG_RESET must be true or false');
  const environment = env.NODE_ENV ?? 'development';
  if (!['development','test','production'].includes(environment)) throw new Error('Invalid NODE_ENV');
  if (environment === 'production' && debug === 'true') throw new Error('Reset cannot run in production');
  const logLevel = env.LOG_LEVEL ?? 'info';
  if (!['debug','info','warn','error'].includes(logLevel)) throw new Error('Invalid LOG_LEVEL');
  const releaseVersion = env.RELEASE_VERSION ?? '1.0.0';
  if (!/^[a-zA-Z0-9._-]{1,64}$/.test(releaseVersion)) throw new Error('Invalid RELEASE_VERSION');
  return { connectionString, databaseUrl:connectionString, port, host, enableDebugReset:debug==='true',
    environment, logLevel, releaseVersion };
}
export const loadConfig = () => readConfig(process.env);

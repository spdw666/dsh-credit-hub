// Pin the browser-facing boundary with a real HTTP server, so the claim in the
// market entry ("a web page could call them") cannot drift back without a test
// failing. The probe values here are what a browser page can actually produce:
// a foreign Origin, no way to read the random Bearer key, and no way to know the port.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {startServer} from '../src/server.mjs';

const KEYS = {apiKey: 'TEST_API_KEY_0123456789abcdef', adminKey: 'TEST_ADMIN_KEY_0123456789abcdef'};

async function harness(t) {
  const ledger = new Map();
  const service = {
    config: {value: {server: {host: '127.0.0.1', port: 0, requestTimeoutMs: 5000}, routes: [], accounts: [], upstreams: []}},
    ledger: {get: (k) => ledger.get(k), set: (k, v) => ledger.set(k, v), records: () => [], usage: () => ({records: []})},
    router: {models: async () => ({object: 'list', data: []}), relay: {status: () => ({})}},
    platforms: {},
    keys: {...KEYS},
    balanceCache: new Map(),
  };
  const server = await startServer(service, {port: 0});
  t.after(() => server.close());
  const call = (path, headers = {}, method = 'GET') => new Promise((resolve, reject) => {
    const url = new URL(server.baseUrl + path);
    const req = http.request({host: url.hostname, port: url.port, path: url.pathname, method, headers: {host: url.host, ...headers}}, (res) => {
      let body = '';
      res.on('data', (d) => (body += d));
      res.on('end', () => resolve({status: res.statusCode, headers: res.headers, body}));
    });
    req.on('error', reject);
    req.end();
  });
  return {call, server};
}

test('a foreign-origin page cannot reach the gateway or the admin surface, with or without a stolen key', async (t) => {
  const {call} = await harness(t);
  for (const path of ['/v1/models', '/admin/free-providers']) {
    const anonymous = await call(path, {origin: 'https://evil.example'});
    assert.equal(anonymous.status, 403, path + ' must reject a foreign origin');
    assert.match(anonymous.body, /origin_rejected/);
    // Even a leaked key does not help: the origin check runs first.
    const withKey = await call(path, {origin: 'https://evil.example', authorization: 'Bearer ' + KEYS.apiKey});
    assert.equal(withKey.status, 403, path + ' must reject the origin before the credential');
  }
});

test('a same-origin caller without a credential is still refused', async (t) => {
  const {call} = await harness(t);
  const anonymous = await call('/v1/models', {});
  assert.equal(anonymous.status, 401);
  assert.match(anonymous.body, /authentication_error/);
  const wrong = await call('/v1/models', {authorization: 'Bearer not-the-key'});
  assert.equal(wrong.status, 401);
});

test('the only unauthenticated surfaces are liveness and the static shell, and the shell cannot be framed', async (t) => {
  const {call} = await harness(t);
  const health = await call('/health', {});
  assert.equal(health.status, 200);
  // The shell is static HTML with a login form; it carries no account data.
  const home = await call('/', {});
  assert.equal(home.status, 200);
  assert.doesNotMatch(home.body, /account-|route-|upstream-/, 'no opaque handles leak into the static shell');
  assert.match(String(home.headers['content-security-policy']), /frame-ancestors 'none'/, 'the shell cannot be framed by another origin');
  assert.match(String(home.headers['content-security-policy']), /connect-src 'self'/, 'the shell may only call its own origin');
});

test('a request that forges the Host header is refused before any routing', async (t) => {
  const {call, server} = await harness(t);
  const host = new URL(server.baseUrl).host;
  assert.ok(host, 'the fixture server must expose its own host');
  const forged = await call('/v1/models', {host: 'attacker.example', authorization: 'Bearer ' + KEYS.apiKey});
  assert.equal(forged.status, 403, 'a forged Host must be refused');
  assert.match(forged.body, /host_rejected/);
});

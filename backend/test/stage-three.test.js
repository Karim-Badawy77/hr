import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { IncomingMessage, ServerResponse } from 'node:http';
import { Duplex } from 'node:stream';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { Session, User } from '../src/models/auth.js';
import { Employee } from '../src/models/employee.js';
import { Group } from '../src/models/group.js';
import { exportReport } from '../src/controllers/reports.js';
import { hashPassword, verifyPassword } from '../src/services/passwords.js';

function request(app, method, path, { headers, body } = {}) {
  const raw = body && JSON.stringify(body);
  const chunks = [];
  const socket = new Duplex({
    read() {},
    write(chunk, _encoding, done) { chunks.push(Buffer.from(chunk)); done(); },
  });
  const req = new IncomingMessage(socket);
  req.url = path;
  req.method = method;
  req.headers = { host: 'hr.local', ...headers };
  if (raw) {
    req.headers['content-type'] = 'application/json';
    req.headers['content-length'] = String(Buffer.byteLength(raw));
    req.push(Buffer.from(raw));
  }
  req.complete = true;
  req.push(null);
  const res = new ServerResponse(req);
  res.assignSocket(socket);
  return new Promise(resolve => {
    res.on('finish', () => resolve({ status: res.statusCode, raw: Buffer.concat(chunks).toString() }));
    app(req, res);
  });
}

test('signed-out requests cannot read or mutate HR records or access uploads', async () => {
  const app = createApp();
  for (const [method, path] of [
    ['GET', '/hr/employees'], ['DELETE', '/hr/employees/example'],
    ['GET', '/hr/groups'], ['POST', '/hr/reports/groups/example'],
    ['GET', '/uploads/example.jpg'],
  ]) {
    assert.equal((await request(app, method, path)).status, 401, path);
  }
  assert.equal((await request(app, 'GET', '/health')).status, 200);
  assert.equal((await request(app, 'POST', '/hr/auth/logout', {
    headers: { origin: 'https://other.example' },
  })).status, 403);
});

test('password verification rejects an incorrect password and salts identical passwords', async () => {
  const password = 'passphrase for testing';
  const hash = await hashPassword(password);
  assert.notEqual(hash, await hashPassword(password));
  assert.equal(await verifyPassword(password, hash), true);
  assert.equal(await verifyPassword('incorrect password', hash), false);
});

test('login issues a cookie, changed credentials invalidate it, and logout deletes its session', async t => {
  const app = createApp();
  const user = { _id: '507f1f77bcf86cd799439011', username: 'admin', credentialVersion: 'original' };
  user.passwordHash = await hashPassword('a long test password');
  const sessions = new Map();
  const query = value => ({ select() { return this; }, lean: async () => value });
  t.mock.method(User, 'findOne', filter => query(
    filter.username === user.username ||
    (filter._id === user._id && filter.credentialVersion === user.credentialVersion) ? user : null,
  ));
  t.mock.method(Session, 'create', async session => sessions.set(session.tokenHash, session));
  t.mock.method(Session, 'findOne', filter => query(sessions.get(filter.tokenHash)));
  t.mock.method(Session, 'deleteOne', async filter => sessions.delete(filter.tokenHash));

  const invalid = await request(app, 'POST', '/hr/auth/login', {
    body: { username: 'admin', password: 'incorrect password' },
  });
  assert.equal(invalid.status, 401);
  assert.equal(sessions.size, 0);

  const valid = await request(app, 'POST', '/hr/auth/login', {
    body: { username: 'ADMIN', password: 'a long test password' },
  });
  assert.equal(valid.status, 200);
  const token = valid.raw.match(/Set-Cookie: hr_session=([a-f0-9]{64});[^\r]+HttpOnly/i)?.[1];
  assert.ok(token);
  assert.ok(sessions.has(createHash('sha256').update(token).digest('hex')));
  const signedIn = { headers: { cookie: 'hr_session=' + token } };
  assert.equal((await request(app, 'GET', '/hr/reports/fields', signedIn)).status, 200);

  user.credentialVersion = 'changed';
  assert.equal((await request(app, 'GET', '/hr/auth/session', signedIn)).status, 401);
  user.credentialVersion = 'original';
  assert.equal((await request(app, 'POST', '/hr/auth/logout', signedIn)).status, 204);
  assert.equal(sessions.size, 0);
  assert.equal((await request(app, 'GET', '/hr/auth/session', signedIn)).status, 401);
});

test('same-origin browser exports reach authentication even when a proxy rewrites Host', async () => {
  const app = createApp();
  const path = '/hr/reports/groups/example';
  const origin = 'https://public.example';
  for (const [site, status] of [
    ['cross-site', 403], ['same-site', 403], [undefined, 403], ['same-origin', 401],
  ]) {
    assert.equal((await request(app, 'POST', path, {
      headers: { origin, ...(site && { 'sec-fetch-site': site }) },
    })).status, status, site ?? 'no Fetch Metadata');
  }
});


test('group reports include selected current units and the technician suffix in rank', async t => {
  const groupId = '507f1f77bcf86cd799439011';
  const memberId = '507f1f77bcf86cd799439012';
  t.mock.method(Group, 'findOne', filter => {
    assert.deepEqual(filter, { _id: groupId, deletedAt: null });
    return { select: () => ({ lean: async () => ({ memberIds: [memberId] }) }) };
  });
  t.mock.method(Employee, 'find', filter => {
    assert.deepEqual(filter, { _id: { $in: [memberId] }, deletedAt: null });
    return {
      select(columns) {
        assert.equal(columns, 'milId name rank current_unit type');
        return this;
      },
      collation() { return this; },
      sort() { return this; },
      lean: async () => [
        { milId: '00123', name: 'أحمد', rank: 'نقيب', type: 'فني', current_unit: 'وحدة الاختبار', nationalId: '12345678901234' },
        { milId: '00124', name: 'محمد', rank: 'رائد', type: 'عامل' },
        { milId: '00125', name: 'علي', rank: 'رائد' },
      ],
    };
  });
  const req = {
    params: { scope: 'groups', id: groupId },
    body: { title: '  تقرير الفريق  ', columns: ['milId', 'name', 'rank', 'current_unit'], format: 'pdf' },
  };
  await exportReport(req, {
    status: code => assert.fail(`Expected report data, received status ${code}`),
    json: data => assert.deepEqual(data, {
      title: 'تقرير الفريق',
      headers: ['الرقم العسكري', 'الاسم', 'الرتبة', 'الوحدة الحالية'],
      rows: [
        ['00123', 'أحمد', 'نقيب ف', 'وحدة الاختبار'],
        ['00124', 'محمد', 'رائد', ''],
        ['00125', 'علي', 'رائد', ''],
      ],
    }),
  });
});


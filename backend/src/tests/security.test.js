const { describe, it } = require('node:test');
const assert = require('node:assert');
const { hashPassword, verifyPassword, SALT_ROUNDS } = require('../security/password');
const { signAccessToken, verifyAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const { registerSchema, loginSchema } = require('../validation/authSchemas');
const { authorize, ROLES } = require('../middlewares/authorize');

describe('password security', () => {
  it('uses bcrypt salt rounds of 12', () => {
    assert.strictEqual(SALT_ROUNDS, 12);
  });

  it('hashes and verifies passwords', async () => {
    const hash = await hashPassword('SecurePass123!');
    assert.notStrictEqual(hash, 'SecurePass123!');
    assert.ok(await verifyPassword('SecurePass123!', hash));
    assert.ok(!(await verifyPassword('WrongPass123!', hash)));
  });
});

describe('JWT security', () => {
  it('issues and verifies access tokens', () => {
    const token = signAccessToken({ userId: 'u1', email: 'a@b.com', role: 'USER' });
    const decoded = verifyAccessToken(token);
    assert.strictEqual(decoded.userId, 'u1');
    assert.strictEqual(decoded.type, 'access');
  });

  it('issues and verifies refresh tokens with separate secret', () => {
    process.env.JWT_REFRESH_SECRET = 'refresh-test-secret';
    const token = signRefreshToken({ userId: 'u1', email: 'a@b.com' });
    const decoded = verifyRefreshToken(token);
    assert.strictEqual(decoded.type, 'refresh');
  });

  it('rejects wrong token types', () => {
    const refresh = signRefreshToken({ userId: 'u1', email: 'a@b.com' });
    assert.throws(() => verifyAccessToken(refresh));
  });
});

describe('input validation', () => {
  it('validates registration payload', () => {
    const ok = registerSchema.safeParse({
      body: { username: 'player1', email: 'p@test.com', password: 'password1' },
    });
    assert.ok(ok.success);

    const bad = registerSchema.safeParse({
      body: { username: 'p', email: 'not-email', password: 'short' },
    });
    assert.ok(!bad.success);
  });

  it('validates login payload', () => {
    const ok = loginSchema.safeParse({ body: { email: 'p@test.com', password: 'secret' } });
    assert.ok(ok.success);
  });
});

describe('authorization', () => {
  it('allows admin role', () => {
    const middleware = authorize('ADMIN');
    const req = { user: { userId: '1', role: ROLES.ADMIN } };
    const res = { status: () => res, json: () => res };
    let called = false;
    middleware(req, res, () => {
      called = true;
    });
    assert.ok(called);
  });

  it('blocks player from admin routes', () => {
    const middleware = authorize('ADMIN');
    const req = { user: { userId: '1', role: ROLES.PLAYER } };
    let statusCode = null;
    const res = {
      status(code) {
        statusCode = code;
        return res;
      },
      json() {
        return res;
      },
    };
    middleware(req, res, () => {});
    assert.strictEqual(statusCode, 403);
  });
});

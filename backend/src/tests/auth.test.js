const { describe, it } = require('node:test');
const assert = require('node:assert');
const { hashToken, generateSecureToken } = require('../utils/tokens');
const { AVATARS, resolveAvatarUrl } = require('../constants/avatars');

describe('token utilities', () => {
  it('hashes tokens consistently', () => {
    const token = 'test-token-123';
    assert.strictEqual(hashToken(token), hashToken(token));
    assert.notStrictEqual(hashToken(token), hashToken('other'));
  });

  it('generates unique secure tokens', () => {
    const a = generateSecureToken();
    const b = generateSecureToken();
    assert.notStrictEqual(a, b);
    assert.ok(a.length >= 32);
  });
});

describe('avatar constants', () => {
  it('includes all required avatars', () => {
    const ids = ['explorer', 'fox', 'robot', 'owl', 'astronaut', 'wizard'];
    for (const id of ids) {
      assert.ok(AVATARS[id], `missing avatar ${id}`);
      assert.ok(AVATARS[id].image);
    }
  });

  it('resolves avatar URLs', () => {
    assert.ok(resolveAvatarUrl('wizard').includes('Wizard'));
    assert.ok(resolveAvatarUrl('invalid').includes('Explorer'));
  });
});

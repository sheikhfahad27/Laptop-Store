const crypto = require('crypto');
const bcrypt = require('bcryptjs');

// Verify hashes created by ASP.NET Core Identity (V3) so existing accounts keep working.
function verifyAspNetIdentity(password, encoded) {
  try {
    const b = Buffer.from(encoded, 'base64');
    if (b[0] !== 1 || b.length < 14) return false;
    const prf = b.readUInt32BE(1), iterations = b.readUInt32BE(5), saltLength = b.readUInt32BE(9);
    if (iterations < 1 || saltLength < 1 || b.length <= 13 + saltLength) return false;
    const salt = b.subarray(13, 13 + saltLength), expected = b.subarray(13 + saltLength);
    const digest = ({0:'sha1',1:'sha256',2:'sha512'})[prf];
    if (!digest) return false;
    const actual = crypto.pbkdf2Sync(password, salt, iterations, expected.length, digest);
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
  } catch { return false; }
}
async function verifyPassword(password, hash) {
  if (typeof hash !== 'string') return false;
  if (hash.startsWith('$2')) return bcrypt.compare(password, hash);
  return verifyAspNetIdentity(password, hash);
}
async function hashPassword(password) { return bcrypt.hash(password, 12); }
module.exports = { verifyPassword, hashPassword };

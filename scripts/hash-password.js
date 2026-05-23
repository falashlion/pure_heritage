#!/usr/bin/env node
const bcrypt = require('bcryptjs');

const pw = process.argv[2];
if (!pw) {
  console.error('Usage: npm run hash -- "your-password-here"');
  process.exit(1);
}
if (pw.length < 8) {
  console.error('Refusing to hash a password shorter than 8 characters.');
  process.exit(1);
}

bcrypt.hash(pw, 12, (err, hash) => {
  if (err) { console.error(err); process.exit(1); }
  console.log(hash);
});

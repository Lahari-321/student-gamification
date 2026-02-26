const bcrypt = require('bcryptjs');

async function generateHash() {
  const password = 'Pwd@123';
  const hash = await bcrypt.hash(password, 12);
  console.log(`Password: ${password}`);
  console.log(`Hash: ${hash}`);
}

generateHash().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});

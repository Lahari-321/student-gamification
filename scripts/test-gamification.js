const { Client } = require('pg');

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is not set in the environment');
  process.exit(1);
}

const [, , studentIdArg = '1', schoolIdArg = '1', activityTypeArg = 'LOGIN'] = process.argv;
const studentId = parseInt(studentIdArg, 10);
const schoolId = parseInt(schoolIdArg, 10);
const activityType = activityTypeArg;
const eventDate = new Date().toISOString().slice(0, 10);

(async () => {
  const client = new Client({ connectionString });
  await client.connect();
  try {
    console.log('Calling apply_xp_event with', { studentId, schoolId, activityType, eventDate });
    const res = await client.query(
      'SELECT student_id, school_id, total_xp, current_streak, longest_streak, last_active_date FROM apply_xp_event($1::int, $2::int, $3::text, $4::date)',
      [studentId, schoolId, activityType, eventDate],
    );
    console.log('Result rows:', res.rows);
  } catch (err) {
    console.error('Error calling apply_xp_event:', err);
    process.exitCode = 2;
  } finally {
    await client.end();
  }
})();

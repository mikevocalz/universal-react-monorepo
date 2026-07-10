// §10 "Prove" step — executes every migration package against an in-process
// Postgres (PGlite) with a Supabase auth-schema shim:
//   up.sql (timestamp order) → verify.sql (assert booleans) → down.sql (reverse).
// Run: node tooling/scripts/validate-migrations.mjs
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dir = 'supabase/migrations';
const packages = readdirSync(dir).filter((d) => /^\d{14}_/.test(d)).sort();
if (!packages.length) {
  console.error('no migration packages found');
  process.exit(1);
}

const db = new PGlite();

// --- Supabase shim: auth schema + roles the policies reference -------------
await db.exec(`
  create schema if not exists auth;
  create table if not exists auth.users (id uuid primary key);
  create or replace function auth.uid() returns uuid
    language sql stable as 'select null::uuid';
  do $$ begin create role anon nologin; exception when duplicate_object then null; end $$;
  do $$ begin create role authenticated nologin; exception when duplicate_object then null; end $$;
  do $$ begin create role service_role nologin; exception when duplicate_object then null; end $$;
`);

const read = (pkg, file) => readFileSync(join(dir, pkg, file), 'utf8');
// PGlite has gen_random_uuid built in; the pgcrypto extension stub isn't loadable.
const prep = (sql) => sql.replace(/create extension if not exists pgcrypto;/g, '');

let failed = false;

// --- up, in order -----------------------------------------------------------
for (const pkg of packages) {
  try {
    await db.exec(prep(read(pkg, 'up.sql')));
    console.log(`✔ up      ${pkg}`);
  } catch (e) {
    console.error(`✖ up      ${pkg}\n  ${e.message}`);
    failed = true;
  }
}

// --- verify: every boolean column in every result row must be true ----------
for (const pkg of packages) {
  if (!existsSync(join(dir, pkg, 'verify.sql'))) continue;
  const statements = prep(read(pkg, 'verify.sql'))
    .split(/;\s*(?=\n|$)/)
    .map((s) => s.replace(/^--.*$/gm, '').trim())
    .filter((s) => s.toLowerCase().startsWith('select'));
  for (const [i, stmt] of statements.entries()) {
    try {
      const res = await db.query(stmt);
      for (const row of res.rows) {
        for (const [col, val] of Object.entries(row)) {
          if (val === false) {
            console.error(`✖ verify  ${pkg} #${i + 1} ${col} = false`);
            failed = true;
          }
        }
      }
    } catch (e) {
      console.error(`✖ verify  ${pkg} #${i + 1}\n  ${e.message}`);
      failed = true;
    }
  }
  console.log(`✔ verify  ${pkg}`);
}

// --- down, reverse order (rollback proof) ------------------------------------
for (const pkg of [...packages].reverse()) {
  try {
    await db.exec(prep(read(pkg, 'down.sql')));
    console.log(`✔ down    ${pkg}`);
  } catch (e) {
    console.error(`✖ down    ${pkg}\n  ${e.message}`);
    failed = true;
  }
}

// --- re-up after teardown proves idempotence + clean rollback ----------------
for (const pkg of packages) {
  try {
    await db.exec(prep(read(pkg, 'up.sql')));
  } catch (e) {
    console.error(`✖ re-up   ${pkg}\n  ${e.message}`);
    failed = true;
  }
}
console.log(failed ? '\nFAILED' : '\nall packages: up ✔ verify ✔ down ✔ re-up ✔');
process.exit(failed ? 1 : 0);

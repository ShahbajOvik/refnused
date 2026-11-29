/**
 * Changes a staff account's email, e.g. to fix a typo. Uses DATABASE_URL, so
 * no MySQL client or login is needed. Signs that account out everywhere.
 *
 *   npm run staff:set-email -- --from admin@gamil.com --to admin@gmail.com
 */
import { parseArgs } from "node:util";

import { changeStaffEmail, StaffAdminError } from "@/auth/staff-admin";
import { createDatabase } from "@refnused/database/db/client";

const { values } = parseArgs({
  options: { from: { type: "string" }, to: { type: "string" } },
});

if (!values.from || !values.to) {
  console.error("Usage: npm run staff:set-email -- --from <current email> --to <new email>");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const { db, close } = createDatabase(process.env.DATABASE_URL, { max: 1 });
try {
  await changeStaffEmail(db, { from: values.from, to: values.to });
  console.log(`Changed ${values.from.trim().toLowerCase()} to ${values.to.trim().toLowerCase()}.`);
  console.log("Their password is unchanged. Check with: npm run staff:list");
} catch (error) {
  if (error instanceof StaffAdminError) console.error(`${error.message}.`);
  else if (error instanceof Error && error.name === "ZodError")
    console.error("That isn't a valid email address.");
  else console.error(error);
  process.exitCode = 1;
} finally {
  await close();
}

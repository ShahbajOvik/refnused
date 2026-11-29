// @vitest-environment node
import { and, eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { auditLog, staffUsers } from "@refnused/database/db/schema";
import type { AppDb } from "@refnused/database/db/types";
import { createTestDb } from "@refnused/database/test/db";

import { changeStaffEmail, createStaff, findStaffIdByEmail } from "./staff-admin";

let db: AppDb;
let close: () => Promise<void>;

beforeAll(async () => {
  ({ db, close } = await createTestDb());
}, 180_000);
afterAll(() => close?.());

describe("changeStaffEmail", { timeout: 30_000 }, () => {
  it("fixes a typo, keeps the account and audits the change", async () => {
    const { id } = await createStaff(
      db,
      { email: "admin@gamil.com", name: "Admin", role: "owner" },
      { type: "system" },
    );
    await expect(
      changeStaffEmail(db, { from: " Admin@Gamil.com ", to: "ADMIN@gmail.com" }),
    ).resolves.toBe(id);

    expect(await findStaffIdByEmail(db, "admin@gmail.com")).toBe(id);
    expect(await findStaffIdByEmail(db, "admin@gamil.com")).toBeNull();
    const [row] = await db.select().from(staffUsers).where(eq(staffUsers.id, id));
    expect(row).toMatchObject({ role: "owner", isActive: true, name: "Admin" });
    const audit = await db
      .select()
      .from(auditLog)
      .where(and(eq(auditLog.entityId, id), eq(auditLog.action, "staff.change_email")));
    expect(audit).toHaveLength(1);
    expect(audit[0]!.changes).toEqual({
      before: { email: "admin@gamil.com" },
      after: { email: "admin@gmail.com" },
    });
  });

  it("refuses an unknown account, a taken email or an invalid one", async () => {
    await createStaff(
      db,
      { email: "a@example.co.uk", name: "A", role: "staff" },
      { type: "system" },
    );
    await createStaff(
      db,
      { email: "b@example.co.uk", name: "B", role: "staff" },
      { type: "system" },
    );
    await expect(
      changeStaffEmail(db, { from: "nobody@example.co.uk", to: "x@example.co.uk" }),
    ).rejects.toThrow(/No staff account/);
    await expect(
      changeStaffEmail(db, { from: "a@example.co.uk", to: "b@example.co.uk" }),
    ).rejects.toThrow(/already exists/);
    await expect(
      changeStaffEmail(db, { from: "a@example.co.uk", to: "not-an-email" }),
    ).rejects.toThrow();
    expect(await findStaffIdByEmail(db, "a@example.co.uk")).not.toBeNull();
  });
});

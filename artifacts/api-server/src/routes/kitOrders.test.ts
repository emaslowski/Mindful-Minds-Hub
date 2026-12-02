import { describe, it } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import kitOrdersRouter, { parseKitOrder, kitOrderRecipients, parsePdDays, parseExtras, parseAssistantPlan, parseGrades, gradesLabel } from "./kitOrders";
import { chooseMailTransport } from "../lib/mail";

const valid = {
  kit: "school",
  grades: [3, 5],
  quantity: 2,
  organization: "Roy-Hart CSD",
  contactName: "Pat Example",
  role: "Principal",
  email: "pat@example.org",
  phone: "555-0100",
  address: "1 School St, Middleport NY",
  payment: "purchase_order",
  poNumber: "PO-123",
  notes: "Start in January",
  source: "https://kits.example",
};

describe("parseKitOrder", () => {
  it("accepts a complete order", () => {
    const r = parseKitOrder(valid);
    assert.equal(r.ok, true);
    if (r.ok) {
      assert.equal(r.order.kit, "school");
      assert.deepEqual(r.order.grades, [3, 5]);
      assert.equal(r.order.quantity, 2);
      assert.equal(r.order.poNumber, "PO-123");
    }
  });

  it("rejects unknown kits and payment methods", () => {
    assert.equal(parseKitOrder({ ...valid, kit: "mega" }).ok, false);
    assert.equal(parseKitOrder({ ...valid, payment: "bitcoin" }).ok, false);
  });

  it("requires organization, name and a valid email", () => {
    assert.equal(parseKitOrder({ ...valid, organization: " " }).ok, false);
    assert.equal(parseKitOrder({ ...valid, contactName: "" }).ok, false);
    assert.equal(parseKitOrder({ ...valid, email: "not-an-email" }).ok, false);
  });

  it("requires a shipping address except for district quotes", () => {
    assert.equal(parseKitOrder({ ...valid, address: "" }).ok, false);
    const district = parseKitOrder({ ...valid, kit: "district", address: "", payment: "quote", quantity: 99, promo: "founding-district" });
    assert.equal(district.ok, true);
    if (district.ok) {
      assert.equal(district.order.quantity, 1);
      assert.equal(district.order.promo, "FOUNDING-DISTRICT");
    }
  });

  it("accepts grade editions 3 to 6 in any shape and labels them", () => {
    assert.deepEqual(parseGrades([5, "3", 3, 9, "x"]), [3, 5]);
    assert.deepEqual(parseGrades("6, 4"), [4, 6]);
    assert.deepEqual(parseGrades(5), [5]);
    assert.deepEqual(parseGrades(undefined), []);
    assert.equal(gradesLabel([5]), "Grade 5");
    assert.equal(gradesLabel([3, 4, 6]), "Grades 3, 4, 6");
    assert.equal(gradesLabel([]), "Not specified");
  });

  it("requires one grade for a classroom, at least one for a school, none for a district", () => {
    assert.equal(parseKitOrder({ ...valid, kit: "classroom", grades: [4] }).ok, true);
    assert.equal(parseKitOrder({ ...valid, kit: "classroom", grades: [] }).ok, false);
    assert.equal(parseKitOrder({ ...valid, kit: "classroom", grades: [3, 4] }).ok, false);
    assert.equal(parseKitOrder({ ...valid, kit: "classroom", grades: "5" }).ok, true);
    const r = parseKitOrder({ ...valid, grades: [] });
    assert.equal(r.ok, false);
    assert.equal(!r.ok && r.error, "Please choose at least one grade edition.");
    const district = parseKitOrder({ ...valid, kit: "district", address: "", payment: "quote", grades: undefined });
    assert.equal(district.ok, true);
    if (district.ok) assert.deepEqual(district.order.grades, []);
  });

  it("accepts the professional-development add-on only as 2 or 3 days", () => {
    assert.equal(parsePdDays(2), 2);
    assert.equal(parsePdDays("3"), 3);
    assert.equal(parsePdDays(0), 0);
    assert.equal(parsePdDays(5), 0);
    assert.equal(parsePdDays("lots"), 0);
    assert.equal(parsePdDays(undefined), 0);

    const none = parseKitOrder(valid);
    assert.equal(none.ok && none.order.pdDays, 0);

    const withPd = parseKitOrder({ ...valid, pdDays: 3, pdTiming: "late August", pdParticipants: "24", pdLocation: "District office, Middleport NY" });
    assert.equal(withPd.ok, true);
    if (withPd.ok) {
      assert.equal(withPd.order.pdDays, 3);
      assert.equal(withPd.order.pdTiming, "late August");
      assert.equal(withPd.order.pdParticipants, "24");
      assert.equal(withPd.order.pdLocation, "District office, Middleport NY");
    }
  });

  it("accepts only the Site Assistant plans the hub knows", () => {
    assert.equal(parseAssistantPlan("standard"), "standard");
    assert.equal(parseAssistantPlan(" Plus "), "plus");
    assert.equal(parseAssistantPlan("unlimited"), "");
    assert.equal(parseAssistantPlan(undefined), "");
    const r = parseKitOrder({ ...valid, assistant: "starter" });
    assert.equal(r.ok && r.order.assistant, "starter");
  });

  it("keeps only known extra materials with positive quantities", () => {
    assert.deepEqual(parseExtras({ workbooks: 2, manual: "3", slides: 9, hub: 1 }), { workbooks: 2, manual: 3 });
    assert.deepEqual(parseExtras({ workbooks: 0, manual: -1 }), {});
    assert.deepEqual(parseExtras({ workbooks: 9999 }), { workbooks: 500 });
    assert.deepEqual(parseExtras("nope"), {});
    assert.deepEqual(parseExtras(undefined), {});
    const r = parseKitOrder({ ...valid, extras: { manual: 1 } });
    assert.equal(r.ok, true);
    if (r.ok) assert.deepEqual(r.order.extras, { manual: 1 });
  });

  it("clamps quantity and trims long text", () => {
    const r = parseKitOrder({ ...valid, quantity: 9999, notes: "x".repeat(10_000) });
    assert.equal(r.ok, true);
    if (r.ok) {
      assert.equal(r.order.quantity, 500);
      assert.equal(r.order.notes.length, 4000);
    }
  });
});

describe("POST /kits/orders", () => {
  it("only offers a mail transport that can actually log in", () => {
    const saved = { ...process.env };
    try {
      for (const k of ["SMTP_HOST", "SMTP_USER", "SMTP_PASS", "GMAIL_REFRESH_TOKEN", "CREDENTIAL_EMAIL_SENDER"]) delete process.env[k];
      assert.equal(chooseMailTransport(), null);
      process.env.SMTP_HOST = "smtp.example.test";   // host alone: the server would reject the login
      assert.equal(chooseMailTransport(), null);
      process.env.SMTP_USER = "orders@example.test";
      process.env.SMTP_PASS = "app-password";
      assert.equal(chooseMailTransport()?.kind, "smtp");
    } finally {
      process.env = saved;
    }
  });

  it("acknowledges an order with a reference when email is not configured, and rejects bad input", async () => {
    const saved = { ...process.env };
    for (const k of ["SMTP_HOST", "SMTP_USER", "SMTP_PASS", "GMAIL_REFRESH_TOKEN", "CREDENTIAL_EMAIL_SENDER"]) delete process.env[k];
    const app = express();
    app.use(express.json());
    app.use("/api", kitOrdersRouter);
    const server = app.listen(0);
    try {
      const { port } = server.address() as { port: number };
      const url = `http://127.0.0.1:${port}/api/kits/orders`;
      const ok = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(valid) });
      assert.equal(ok.status, 200);
      const body = (await ok.json()) as { ok: boolean; reference: string; emailed: boolean };
      assert.equal(body.ok, true);
      assert.equal(body.emailed, false);
      assert.match(body.reference, /^BSK-\d{8}-[0-9A-F]{4}$/);

      const bad = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...valid, email: "nope" }) });
      assert.equal(bad.status, 400);
      assert.deepEqual(await bad.json(), { error: "Please enter a valid email address." });
    } finally {
      server.close();
      process.env = saved;
    }
  });
});

describe("kitOrderRecipients", () => {
  it("prefers KIT_ORDER_EMAILS, then SITE_OWNER_EMAILS, then the first admin", () => {
    const saved = { ...process.env };
    try {
      process.env.KIT_ORDER_EMAILS = "sales@example.org, two@example.org";
      process.env.SITE_OWNER_EMAILS = "owner@example.org";
      process.env.ADMIN_EMAILS = "admin1@example.org,admin2@example.org";
      assert.deepEqual(kitOrderRecipients(), ["sales@example.org", "two@example.org"]);
      delete process.env.KIT_ORDER_EMAILS;
      assert.deepEqual(kitOrderRecipients(), ["owner@example.org"]);
      delete process.env.SITE_OWNER_EMAILS;
      assert.deepEqual(kitOrderRecipients(), ["admin1@example.org"]);
    } finally {
      process.env = saved;
    }
  });
});

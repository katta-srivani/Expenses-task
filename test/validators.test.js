import assert from "node:assert/strict";
import test from "node:test";
import { loginSchema, registerSchema } from "../src/validators/authSchemas.js";
import { createExpenseSchema } from "../src/validators/taskSchemas.js";

test("register schema normalizes email and accepts valid data", () => {
  const parsed = registerSchema.parse({
    body: {
      name: "Asha Sharma",
      email: "ASHA@EXAMPLE.COM",
      password: "Password@123"
    }
  });

  assert.equal(parsed.body.email, "asha@example.com");
});

test("login schema rejects invalid email", () => {
  const parsed = loginSchema.safeParse({
    body: {
      email: "not-an-email",
      password: "Password@123"
    }
  });

  assert.equal(parsed.success, false);
});

test("create expense schema requires amount and category", () => {
  const parsed = createExpenseSchema.parse({
    body: {
      title: "Lunch",
      amount: 250,
      category: "Food"
    }
  });

  assert.equal(parsed.body.amount, 250);
  assert.equal(parsed.body.category, "Food");
});

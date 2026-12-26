import test from "node:test";
import assert from "node:assert/strict";
import {
  authCookieOptions,
  normalizeEmail,
  validateLogin,
  validateRegistration
} from "./auth.js";

test("registration validates required fields and password bounds", () => {
  assert.equal(validateRegistration({
    name: "Riya",
    email: "riya@example.com",
    password: "securepass"
  }), null);
  assert.match(validateRegistration({
    name: "R",
    email: "not-an-email",
    password: "short"
  }), /Name must/);
  assert.match(validateRegistration({
    name: "Riya",
    email: "riya@example.com",
    password: "short"
  }), /Password must/);
});

test("login rejects missing credentials and email normalization is stable", () => {
  assert.equal(validateLogin({ email: "riya@example.com", password: "secret" }), null);
  assert.match(validateLogin({ email: "", password: "secret" }), /valid email/);
  assert.equal(normalizeEmail("  Riya@Example.COM "), "riya@example.com");
});

test("auth cookies are HttpOnly and use secure flags in production", () => {
  const previousMode = process.env.NODE_ENV;
  const previousCookieSecure = process.env.COOKIE_SECURE;
  process.env.NODE_ENV = "production";
  delete process.env.COOKIE_SECURE;
  assert.deepEqual(authCookieOptions(), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 604800000
  });
  if (previousMode === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = previousMode;
  if (previousCookieSecure === undefined) delete process.env.COOKIE_SECURE;
  else process.env.COOKIE_SECURE = previousCookieSecure;
});

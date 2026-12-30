import test from "node:test";
import assert from "node:assert/strict";
import { errorHandler } from "./errorHandler.js";

function response() {
  return {
    statusCode: 0,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

test("malformed and oversized request bodies return safe client errors", () => {
  const malformedResponse = response();
  errorHandler({ type: "entity.parse.failed", status: 400, message: "raw body data" }, {}, malformedResponse);
  assert.equal(malformedResponse.statusCode, 400);
  assert.deepEqual(malformedResponse.body, { message: "Request body must contain valid JSON." });

  const oversizedResponse = response();
  errorHandler({ type: "entity.too.large", status: 413, message: "raw body data" }, {}, oversizedResponse);
  assert.equal(oversizedResponse.statusCode, 413);
  assert.deepEqual(oversizedResponse.body, { message: "Request body is too large." });
});

test("duplicate budget and email keys receive accurate conflict messages", () => {
  const budgetResponse = response();
  errorHandler({
    code: 11000,
    keyPattern: { userId: 1, month: 1, year: 1 },
    message: "duplicate"
  }, {}, budgetResponse);
  assert.equal(budgetResponse.statusCode, 409);
  assert.deepEqual(budgetResponse.body, { message: "A budget already exists for this month." });

  const emailResponse = response();
  errorHandler({ code: 11000, keyPattern: { email: 1 } }, {}, emailResponse);
  assert.equal(emailResponse.statusCode, 409);
  assert.deepEqual(emailResponse.body, { message: "An account with this email already exists." });
});

test("unexpected errors do not log request details or expose internal messages", () => {
  const originalError = console.error;
  const logged = [];
  console.error = (...args) => logged.push(args);
  try {
    const res = response();
    errorHandler({ name: "MongoError", message: "sensitive request body", body: "secret" }, {}, res);
    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, { message: "Internal server error." });
    assert.equal(JSON.stringify(logged).includes("sensitive"), false);
    assert.equal(JSON.stringify(logged).includes("secret"), false);
  } finally {
    console.error = originalError;
  }
});

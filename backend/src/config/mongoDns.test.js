import test from "node:test";
import assert from "node:assert/strict";
import { configureMongoDns } from "./mongoDns.js";

test("MongoDB DNS override preserves defaults when unset or blank", () => {
  const calls = [];
  configureMongoDns(undefined, (servers) => calls.push(servers));
  configureMongoDns("  ", (servers) => calls.push(servers));
  assert.deepEqual(calls, []);
});

test("MongoDB DNS override applies comma-separated trimmed resolver addresses", () => {
  let configuredServers;
  configureMongoDns("192.0.2.1, 198.51.100.2 ", (servers) => { configuredServers = servers; });
  assert.deepEqual(configuredServers, ["192.0.2.1", "198.51.100.2"]);
});

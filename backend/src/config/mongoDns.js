import { setServers } from "node:dns";

export function configureMongoDns(value = process.env.MONGODB_DNS_SERVERS, applyServers = setServers) {
  if (typeof value !== "string" || value.trim() === "") return;

  const servers = value.split(",").map((server) => server.trim()).filter(Boolean);
  if (servers.length > 0) applyServers(servers);
}

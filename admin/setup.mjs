import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { parseEnv } from "node:util";

const file = new URL("./.env.local", import.meta.url);
if (!existsSync(file)) {
  const root = new URL("../.env.local", import.meta.url);
  const mongo = process.env.MONGODB_URI || (existsSync(root) && parseEnv(readFileSync(root, "utf8")).MONGODB_URI);
  if (!mongo) throw new Error("Set MONGODB_URI before starting the admin panel.");
  writeFileSync(file, [
    "ADMIN_ACCESS_KEY=" + randomBytes(32).toString("hex"),
    "ADMIN_SESSION_SECRET=" + randomBytes(32).toString("hex"),
    "MONGODB_URI='" + mongo.replaceAll("$", "\\$") + "'",
    "MARKETPLACE_URL=http://localhost:3000",
    "",
  ].join("\n"), { flag: "wx", mode: 0o600 });
  console.log("Your private admin access key is in admin/.env.local");
}

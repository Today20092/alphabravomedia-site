import { execFileSync } from "node:child_process";
import { test } from "@playwright/test";

test("gear search, kits and filters work", ({ baseURL }) => {
  execFileSync(process.execPath, ["scripts/check-gear-shop.mjs"], { env: { ...process.env, GEAR_TEST_ORIGIN: baseURL }, stdio: "pipe" });
});

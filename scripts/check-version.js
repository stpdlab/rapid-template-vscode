#!/usr/bin/env node
const { execSync } = require("child_process");
const pkg = require("../package.json");

const publisher = "<your-publisher>";
const extension = "<your-extension-name>";
const version = pkg.version;

try {
  const output = execSync(`vsce show ${publisher}.${extension}`, {
    encoding: "utf-8",
  });

  if (output.includes(version)) {
    console.error(
      `❌ Version ${version} already exists in Marketplace. Please bump package.json.`
    );
    process.exit(1);
  } else {
    console.log(`✅ Version ${version} is free to publish.`);
  }
} catch (err) {
  console.warn(
    "⚠️ Could not check Marketplace (maybe extension not published yet?)."
  );
  console.log(`Assuming version ${version} is free.`);
}
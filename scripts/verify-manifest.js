const { createHash } = require("node:crypto");
const { execFileSync } = require("node:child_process");
const { readdir, readFile } = require("node:fs/promises");
const path = require("node:path");

const rootDirectory = path.resolve(__dirname, "..");
const dataDirectory = path.join(rootDirectory, "data");
const manifestPath = path.join(rootDirectory, "manifest.json");

async function getFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (entry.name === ".DS_Store") {
      continue;
    }

    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await getFiles(entryPath)));
    } else if (entry.isFile()) {
      files.push(entryPath);
    }
  }

  return files;
}

async function verifyManifest() {
  const files = (await getFiles(dataDirectory)).sort();
  const manifest = {};

  for (const filePath of files) {
    const contents = await readFile(filePath);
    const relativePath = path
      .relative(dataDirectory, filePath)
      .split(path.sep)
      .join("/");
    manifest[relativePath] = createHash("sha256")
      .update(contents)
      .digest("hex");
  }

  const expectedManifest = `${JSON.stringify(manifest, null, 2)}\n`;
  const currentManifest = await readFile(manifestPath, "utf8");

  if (currentManifest !== expectedManifest) {
    console.error(
      'Manifest is out of date. Run "node scripts/generate-manifest.js" to update it.',
    );
    process.exit(1);
  }

  try {
    execFileSync(
      "git",
      ["diff", "--quiet", "--", path.relative(rootDirectory, manifestPath)],
      { cwd: rootDirectory, stdio: "ignore" },
    );
  } catch (error) {
    if (error.status !== 1) {
      throw error;
    }

    console.error(
      'manifest.json has unstaged changes. Stage it with "git add manifest.json" before committing.',
    );
    process.exit(1);
  }

  console.log(
    `Verified ${path.relative(rootDirectory, manifestPath)} for ${files.length} files.`,
  );
}

verifyManifest().catch((error) => {
  console.error("Failed to verify manifest:", error);
  process.exitCode = 1;
});

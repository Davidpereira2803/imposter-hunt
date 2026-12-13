// Export small runtime copies; keep the approved original artwork untouched.
const fs = require("node:fs/promises");
const path = require("node:path");
const { generateImageAsync, getPngInfo } = require("@expo/image-utils");

async function main() {
  const projectRoot = path.resolve(__dirname, "..");
  const directory = path.join(projectRoot, "assets/roles");
  const output = path.join(directory, "runtime");
  await fs.mkdir(output, { recursive: true });
  let bytes = 0;
  for (const file of (await fs.readdir(directory)).filter((name) => name.endsWith(".png")).sort()) {
    const { source } = await generateImageAsync({ projectRoot }, {
      src: path.join(directory, file), width: 384, height: 384,
      resizeMode: "contain", backgroundColor: "transparent", removeTransparency: false,
    });
    const destination = path.join(output, file);
    await fs.writeFile(destination, source);
    const info = await getPngInfo(destination);
    if (info.width !== 384 || info.height !== 384) throw new Error(`Invalid dimensions: ${file}`);
    bytes += source.length;
  }
  console.log(`Runtime role portraits exported: ${(bytes / 1024 / 1024).toFixed(2)} MiB`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; });

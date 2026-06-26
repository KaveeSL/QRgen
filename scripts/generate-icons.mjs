import { execSync } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const buildDir = path.join(root, "build");
const electronDir = path.join(root, "electron");
const sourcePath = path.join(root, "public", "icon.png");
const pngPath = path.join(buildDir, "icon.png");
const electronIconPath = path.join(electronDir, "icon.png");
const iconsetDir = path.join(buildDir, "icon.iconset");

const iconset = [
  ["icon_16x16.png", 16],
  ["icon_16x16@2x.png", 32],
  ["icon_32x32.png", 32],
  ["icon_32x32@2x.png", 64],
  ["icon_128x128.png", 128],
  ["icon_128x128@2x.png", 256],
  ["icon_256x256.png", 256],
  ["icon_256x256@2x.png", 512],
  ["icon_512x512.png", 512],
  ["icon_512x512@2x.png", 1024],
];

async function main() {
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`Source icon not found: ${sourcePath}`);
  }

  fs.mkdirSync(buildDir, { recursive: true });

  const source = fs.readFileSync(sourcePath);
  await sharp(source).resize(1024, 1024).png().toFile(pngPath);
  await sharp(source).resize(1024, 1024).png().toFile(electronIconPath);
  console.log("Copied public/icon.png → build/icon.png + electron/icon.png");

  if (fs.existsSync(iconsetDir)) {
    fs.rmSync(iconsetDir, { recursive: true });
  }
  fs.mkdirSync(iconsetDir);

  for (const [name, size] of iconset) {
    await sharp(source).resize(size, size).png().toFile(path.join(iconsetDir, name));
  }

  execSync(`iconutil -c icns "${iconsetDir}" -o "${path.join(buildDir, "icon.icns")}"`, {
    stdio: "inherit",
  });
  console.log("Created build/icon.icns");

  fs.rmSync(iconsetDir, { recursive: true });

  const { default: pngToIco } = await import("png-to-ico");
  const icoBuf = await pngToIco([
    await sharp(source).resize(16, 16).png().toBuffer(),
    await sharp(source).resize(32, 32).png().toBuffer(),
    await sharp(source).resize(48, 48).png().toBuffer(),
    await sharp(source).resize(64, 64).png().toBuffer(),
    await sharp(source).resize(128, 128).png().toBuffer(),
    await sharp(source).resize(256, 256).png().toBuffer(),
  ]);
  fs.writeFileSync(path.join(buildDir, "icon.ico"), icoBuf);
  console.log("Created build/icon.ico");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

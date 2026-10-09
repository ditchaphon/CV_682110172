import * as esbuild from "esbuild";
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";

// รวม React + ตัวแสดงโมเดลเป็นไฟล์พร้อมใช้
const settings = {
  entryPoints: ["src/main.jsx"],
  bundle: true,
  outfile: "assets/portfolio-app.js",
  format: "iife",
  define: { "process.env.NODE_ENV": '"production"' },
  supported: { "template-literal": false },
  minify: true,
  legalComments: "inline",
  logLevel: "info",
};

// แปลง GLB แต่ละไฟล์เป็นสคริปต์แยก ให้เว็บโหลดเฉพาะตอนเลื่อนถึงเมือง
// ใช้ <script> แทน fetch จึงยังดับเบิลคลิกเปิด index.html (file://) ได้
async function buildModels() {
  await mkdir("assets/models", { recursive: true });
  for (const file of await readdir("models")) {
    if (!file.endsWith(".glb")) continue;
    const name = file.replace(/\.glb$/, "");
    const base64 = (await readFile(`models/${file}`)).toString("base64");
    await writeFile(
      `assets/models/${name}.js`,
      `(window.portfolioModels=window.portfolioModels||{})[${JSON.stringify(name)}]="${base64}";\n`,
    );
  }
}

// คัดเฉพาะไฟล์ที่ผู้เข้าชมต้องใช้ไปไว้ใน dist/ สำหรับ deploy
// ไฟล์ .blend, src, scripts และ package.json จึงไม่ถูกเผยแพร่
async function buildDist() {
  await rm("dist", { recursive: true, force: true });
  await mkdir("dist");
  for (const path of ["index.html", "styles", "assets", "images"]) {
    await cp(path, `dist/${path}`, { recursive: true });
  }
}

await buildModels();

if (process.argv.includes("--watch")) {
  const context = await esbuild.context(settings);
  await context.watch();
  const server = await context.serve({
    servedir: ".",
    host: "127.0.0.1",
    port: 5174,
  });
  console.log(`เปิดเว็บ: http://127.0.0.1:${server.port}`);
} else {
  await esbuild.build(settings);
  if (process.argv.includes("--dist")) await buildDist();
}

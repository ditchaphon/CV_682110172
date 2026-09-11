import * as esbuild from "esbuild";

// รวม React + ตัวแสดงโมเดล + ไฟล์ GLB เป็นไฟล์พร้อมใช้
// จึงเปิด index.html โดยตรงได้โดยไม่ต้องดาวน์โหลดโมเดลผ่าน fetch(file://)
const settings = {
  entryPoints: ["src/main.jsx"],
  bundle: true,
  outfile: "assets/portfolio-app.js",
  format: "iife",
  loader: { ".glb": "dataurl" },
  define: { "process.env.NODE_ENV": '"production"' },
  supported: { "template-literal": false },
  minify: true,
  legalComments: "inline",
  logLevel: "info",
};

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
}

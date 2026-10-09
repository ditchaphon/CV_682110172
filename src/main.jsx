import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./legacy/navigation.js";
import "./legacy/page-motion.js";
import "./cv/buildCv.js";

// React ดูแลเฉพาะส่วนที่ต้องมี state: เมือง ห้อง และหน้าต่างโปรเจกต์
// เนื้อหาพอร์ตโฟลิโอหลักยังอ่านและแก้ได้ตรง ๆ ใน index.html
createRoot(document.getElementById("city-root")).render(<App />);

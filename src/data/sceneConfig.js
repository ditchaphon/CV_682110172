// model คือชื่อไฟล์ใน models/ (ไม่ต้องใส่ .glb)
// ตำแหน่งป้ายใช้พิกัดจาก Blender: [X, Y, Z]
// เปลี่ยนตำแหน่งอาคารใน Blender แล้วแก้ตัวเลขที่นี่ให้ตรงกัน
export const scenes = {
  city: {
    model: "coastal-city",
    title: "DJ City",
    labels: [
      { id: "home", text: "Home", position: [2, -25, 12] },
      { id: "projects", text: "Projects ↗", position: [23, -2, 37] },
      { id: "skills", text: "Skills", position: [43, 22, 21] },
      { id: "growth", text: "Growth", position: [23, 22, 26] },
      { id: "leadership", text: "Leadership", position: [43, -25, 16] },
      { id: "contact", text: "Contact", position: [2, 22, 10] },
    ],
  },
  room: {
    model: "projects-room",
    title: "Projects & Experience",
    // id ต้องตรงกับหัวข้อ <h3> ของการ์ดใน index.html เพื่อให้โต๊ะเปิดโปรเจกต์ถูกอัน
    // แม้จะเพิ่ม ลบ หรือสลับลำดับการ์ด
    labels: [
      {
        id: "AI-Powered Smart City Leadership",
        text: "Smart City",
        position: [-4, 3.2, 4],
      },
      { id: "HYLIFE Hackathon 2025", text: "HYLIFE", position: [3.4, 3.2, 4] },
      { id: "กองดอง (GongDong)", text: "GongDong", position: [-4, -2, 4] },
      { id: "CCTV-NanNang", text: "CCTV", position: [3.4, -2, 4] },
    ],
  },
};

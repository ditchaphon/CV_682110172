import cityFile from "../../models/coastal-city.glb";
import roomFile from "../../models/projects-room.glb";

// ตำแหน่งป้ายใช้พิกัดจาก Blender: [X, Y, Z]
// เปลี่ยนตำแหน่งอาคารใน Blender แล้วแก้ตัวเลขที่นี่ให้ตรงกัน
export const scenes = {
  city: {
    file: cityFile,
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
    file: roomFile,
    title: "Projects & Experience",
    labels: [
      { id: "0", text: "01 · Smart City", position: [-4, 3.2, 4] },
      { id: "1", text: "02 · HYLIFE", position: [3.4, 3.2, 4] },
      { id: "2", text: "03 · Shibuya", position: [-4, -2, 4] },
      { id: "3", text: "04 · CCTV", position: [3.4, -2, 4] },
    ],
  },
};

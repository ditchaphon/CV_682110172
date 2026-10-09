// อ่านจาก HTML เดิม เพื่อแก้เนื้อหาเพียงที่เดียว ไม่ต้องคัดลอกข้อมูลซ้ำ
export function readProjects() {
  return [...document.querySelectorAll("#projects .project-card")].map(
    (card) => {
      const image = card.querySelector("img");
      const link = card.querySelector(".project-link");
      return {
        title: card.querySelector("h3").textContent,
        labels: [...card.querySelectorAll(".card-topline span")].map((label) =>
          label.textContent.trim(),
        ),
        paragraphs: [...card.querySelectorAll("p")].map((p) =>
          p.textContent.trim(),
        ),
        tags: [...card.querySelectorAll(".tag-list li")].map(
          (tag) => tag.textContent,
        ),
        image: image
          ? { src: image.getAttribute("src"), alt: image.alt }
          : null,
        link: link ? { href: link.href, text: link.textContent.trim() } : null,
      };
    },
  );
}

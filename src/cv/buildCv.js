import { readProjects } from "../data/readProjects.js";

// สร้าง CV จากเนื้อหาใน index.html — แก้ข้อมูลที่ index.html ที่เดียว CV จะอัปเดตตาม
// CV ซ่อนบนหน้าเว็บ และแสดงแทนทั้งหน้าเมื่อสั่งพิมพ์ / Save as PDF (ดู styles/cv.css)

const clean = (text) => (text ?? "").replace(/\s+/g, " ").trim();
const textOf = (selector, root = document) =>
  clean(root.querySelector(selector)?.textContent);
const textsOf = (selector, root = document) =>
  [...root.querySelectorAll(selector)].map((el) => clean(el.textContent));

function readProfile() {
  const meta = [...document.querySelectorAll(".hero-meta div")].map((row) => ({
    label: textOf("dt", row),
    value: textOf("dd", row),
  }));
  const photo = document.querySelector(".profile-photo");

  return {
    name: textOf(".brand-text"),
    role: textOf(".hero .eyebrow"),
    summary: textsOf(".hero-summary"),
    meta,
    photo: photo ? { src: photo.getAttribute("src"), alt: photo.alt } : null,
    contacts: [...document.querySelectorAll(".contact-list a")].map((a) => ({
      text: clean(a.textContent),
      href: a.href,
    })),
    skills: [...document.querySelectorAll("#skills .skill-group")].map(
      (group) => ({ title: textOf("h3", group), items: textsOf("li", group) }),
    ),
    training: [...document.querySelectorAll("#growth .timeline-item")].map(
      (item) => ({ title: textOf("h3", item), detail: textOf("p", item) }),
    ),
    leadership: {
      title: textOf("#leadership h2"),
      detail: textOf("#leadership .section-heading p"),
      strengths: [...document.querySelectorAll("#leadership .impact-card")].map(
        (card) => ({ title: textOf("h3", card), detail: textOf("p", card) }),
      ),
    },
  };
}

function el(tag, className, children = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  for (const child of [].concat(children)) {
    if (child == null || child === "") continue;
    node.append(child);
  }
  return node;
}

function section(title, children) {
  return el("section", "cv-section", [el("h2", "", title), ...children]);
}

function tagList(items, className) {
  return el(
    "ul",
    className,
    items.map((item) => el("li", "", item)),
  );
}

function contactLabel(href) {
  if (href.startsWith("mailto:")) return "Email";
  if (href.startsWith("tel:")) return "Phone";
  if (href.includes("github.com")) return "GitHub";
  return "Location";
}

function renderCv(profile, projects) {
  const photo = profile.photo
    ? Object.assign(document.createElement("img"), {
        className: "cv-photo",
        src: profile.photo.src,
        alt: profile.photo.alt,
      })
    : null;

  const contacts = el(
    "ul",
    "cv-contact",
    profile.contacts.map((contact) => {
      const link = el("a", "", contact.text.replace(/^GitHub:\s*/, ""));
      link.href = contact.href;
      return el("li", "", [el("span", "", contactLabel(contact.href)), link]);
    }),
  );

  const skills = profile.skills.map((group) =>
    el("div", "cv-skill-group", [
      el("h3", "", group.title),
      tagList(group.items, "cv-chips"),
    ]),
  );

  const training = el(
    "ul",
    "cv-training",
    profile.training.map((item) =>
      el("li", "", [el("strong", "", item.title), el("span", "", item.detail)]),
    ),
  );

  const side = el("aside", "cv-side", [
    photo,
    section("Contact", [contacts]),
    section("Skills", skills),
    section("Training", [training]),
  ]);

  const projectEntries = projects.map((project) =>
    el("div", "cv-entry", [
      el("div", "cv-entry-head", [
        el("h3", "", project.title),
        el("span", "cv-meta", project.labels[0]),
      ]),
      el("p", "cv-sub", project.labels[1]),
      ...project.paragraphs.map((text) => el("p", "", text)),
      tagList(project.tags, "cv-tags"),
      project.link
        ? el("p", "cv-link", project.link.href.replace(/^https?:\/\//, ""))
        : null,
    ]),
  );

  const { leadership } = profile;
  const main = el("main", "cv-main", [
    el("header", "cv-name", [
      el("h1", "", profile.name),
      el("p", "cv-role", profile.role),
    ]),
    ...profile.summary.map((text) => el("p", "cv-summary", text)),
    section(
      "Education",
      profile.meta.length
        ? [
            el("div", "cv-entry", [
              el("div", "cv-entry-head", [
                el(
                  "h3",
                  "",
                  profile.meta.find((m) => m.label === "Location")?.value,
                ),
                el(
                  "span",
                  "cv-meta",
                  profile.meta
                    .filter((m) => m.label !== "Location")
                    .map((m) => `${m.label} ${m.value}`)
                    .join(" · "),
                ),
              ]),
            ]),
          ]
        : [],
    ),
    section("Projects & Experience", projectEntries),
    section("Leadership", [
      el("div", "cv-entry", [
        el("h3", "", leadership.title),
        el("p", "", leadership.detail),
      ]),
      el(
        "div",
        "cv-strengths",
        leadership.strengths.map((item) =>
          el("div", "", [
            el("strong", "", item.title),
            el("span", "", item.detail),
          ]),
        ),
      ),
    ]),
  ]);

  const cv = el("article", "cv-page", [side, main]);
  cv.id = "cv";
  cv.setAttribute("aria-hidden", "true");
  return cv;
}

document.body.append(renderCv(readProfile(), readProjects()));

document.querySelectorAll("[data-cv-print]").forEach((button) =>
  button.addEventListener("click", (event) => {
    event.preventDefault();
    window.print();
  }),
);

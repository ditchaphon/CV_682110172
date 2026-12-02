import React, { useCallback, useEffect, useRef, useState } from "react";
import ModelViewer from "./components/ModelViewer.jsx";
import ProjectPanel from "./components/ProjectPanel.jsx";
import { scenes } from "./data/sceneConfig.js";
import { readProjects } from "./data/readProjects.js";

export default function App() {
  const [view, setView] = useState("city");
  const [expanded, setExpanded] = useState(false);
  const [night, setNight] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [resetKey, setResetKey] = useState(0);
  const [projects] = useState(readProjects);
  const viewer = useRef(null);
  const isRoom = view === "room";

  // Projects เปิดห้อง; หัวข้ออื่นเลื่อนไปเนื้อหาเดิมโดยไม่สร้างห้องเพิ่ม
  const openLocation = useCallback((id) => {
    if (id === "projects") {
      setView("room");
      setExpanded(true);
      setNight(false);
      return;
    }
    setExpanded(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }, []);
  const openProject = useCallback(
    (title) => {
      const index = projects.findIndex((project) => project.title === title);
      if (index !== -1) setSelectedProject(index);
    },
    [projects],
  );

  useEffect(() => {
    const open = (event) => {
      event.preventDefault();
      setView("city");
      setExpanded(true);
    };
    const links = document.querySelectorAll("[data-city-open]");
    links.forEach((link) => link.addEventListener("click", open));
    return () =>
      links.forEach((link) => link.removeEventListener("click", open));
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const previousFocus = document.activeElement;
    document.body.classList.add("city-open");
    viewer.current.querySelector("button")?.focus();
    const keydown = (event) => {
      if (event.key === "Escape") {
        if (selectedProject !== null) setSelectedProject(null);
        else if (isRoom) setView("city");
        else setExpanded(false);
      }
      if (event.key === "Tab") {
        const items = [
          ...viewer.current.querySelectorAll('button,a,[tabindex="0"]'),
        ].filter((item) => !item.hidden && !item.disabled);
        const first = items[0],
          last = items.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", keydown);
    return () => {
      document.body.classList.remove("city-open");
      document.removeEventListener("keydown", keydown);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [expanded, isRoom, selectedProject]);

  function returnToCity() {
    setView("city");
    setSelectedProject(null);
  }

  return (
    <section
      ref={viewer}
      className={`blender-view ${expanded ? "is-expanded" : ""} ${night ? "is-night" : ""}`}
      role={expanded ? "dialog" : "region"}
      aria-modal={expanded || undefined}
      aria-label={scenes[view].title}
    >
      <ModelViewer
        config={scenes[view]}
        night={night}
        resetKey={resetKey}
        onPick={isRoom ? openProject : openLocation}
      />
      <header className="viewer-toolbar">
        <div>
          <span className="viewer-eyebrow">
            {isRoom ? "01 / PROJECTS" : "COASTAL DISTRICT"}
          </span>
          <h2>
            {isRoom ? "Projects & Experience" : "DJ City"}
            <span>●</span>
          </h2>
        </div>
        <div className="viewer-buttons">
          {isRoom && <button onClick={returnToCity}>← City</button>}
          <button onClick={() => setNight(!night)} aria-pressed={night}>
            {night ? "Day" : "Night"}
          </button>
          <button onClick={() => setResetKey(resetKey + 1)}>Reset view</button>
          <button
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
          >
            {expanded ? "Close ×" : "Expand ↗"}
          </button>
        </div>
      </header>
      <div className="viewer-bottom">
        <p>
          {isRoom
            ? "เลือกโต๊ะเพื่อดูโปรเจกต์"
            : "เลือกอาคาร Projects เพื่อเข้าห้อง"}
          <small>ลากเพื่อหมุน · เปิดเต็มจอเพื่อซูม</small>
        </p>
        <nav aria-label={isRoom ? "Project selection" : "City navigation"}>
          {isRoom
            ? projects.map((project, index) => (
                <button
                  key={project.title}
                  title={project.title}
                  onClick={() => setSelectedProject(index)}
                  aria-pressed={selectedProject === index}
                >
                  {String(index + 1).padStart(2, "0")} · {project.title}
                </button>
              ))
            : scenes.city.labels.map((label) => (
                <button key={label.id} onClick={() => openLocation(label.id)}>
                  {label.id === "projects" ? "Projects ↗" : label.text}
                </button>
              ))}
        </nav>
      </div>
      {isRoom && selectedProject !== null && (
        <ProjectPanel
          project={projects[selectedProject]}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </section>
  );
}

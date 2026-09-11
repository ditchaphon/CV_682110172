import React from "react";

export default function ProjectPanel({ project, onClose }) {
  return (
    <aside className="project-detail" aria-label={project.title}>
      <button
        className="detail-close"
        onClick={onClose}
        aria-label="ปิดรายละเอียดโปรเจกต์"
      >
        ×
      </button>
      <span className="viewer-eyebrow">Projects & Experience</span>
      <h3>{project.title}</h3>
      {project.image && <img src={project.image.src} alt={project.image.alt} />}
      {project.paragraphs.map((text, index) => (
        <p key={index}>{text}</p>
      ))}
      <ul className="detail-tags">
        {project.tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
      {project.link && (
        <a href={project.link.href} target="_blank" rel="noreferrer">
          {project.link.text}
        </a>
      )}
    </aside>
  );
}

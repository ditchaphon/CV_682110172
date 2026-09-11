import React, { useEffect, useRef, useState } from "react";
import { createModelViewer } from "../three/createModelViewer.js";

// ส่วนนี้เชื่อม React กับตัวแสดง GLB เท่านั้น ไม่มีการสร้างโมเดลใน JavaScript
export default function ModelViewer({ config, night, onPick, resetKey }) {
  const container = useRef(null);
  const picker = useRef(onPick);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    picker.current = onPick;
  }, [onPick]);

  useEffect(() => {
    setLoading(true);
    setError("");
    let active = true;
    let viewer;
    try {
      viewer = createModelViewer(container.current, config, night, (id) =>
        picker.current(id),
      );
      viewer.ready
        .then(() => {
          if (active) setLoading(false);
        })
        .catch((error) => {
          if (active) {
            setError(error.message);
            setLoading(false);
          }
        });
    } catch (error) {
      setError(error.message);
      setLoading(false);
    }
    return () => {
      active = false;
      viewer?.dispose();
    };
  }, [config, night, resetKey]);

  return (
    <div className="model-viewer" ref={container}>
      {loading && (
        <div className="model-message" role="status">
          กำลังเปิดโมเดล…
        </div>
      )}
      {error && (
        <div className="model-message" role="alert">
          เปิดโมเดลไม่ได้: {error}
        </div>
      )}
    </div>
  );
}

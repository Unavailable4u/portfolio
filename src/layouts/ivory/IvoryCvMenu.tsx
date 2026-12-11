import { useCallback, useId, useRef, useState } from "react";
import { useClickOutside } from "../../hooks/useClickOutside";
import { cvStyles, portfolioPdf } from "../../lib/cv";
import { openCvPreview } from "../../lib/cvPreview";
import Icon from "./Icon";

/** "Download CV" button in the header with a small panel listing the generated CV styles. */
function IvoryCvMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, open, close);

  return (
    <div className="cvm" ref={ref}>
      <button
        type="button"
        className="btn sm cvm-btn"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Download CV"
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name="download" />
        <span className="cvm-label">Download CV</span>
        <svg className="icon cvm-chev" aria-hidden="true">
          <use href="#i-chevron" />
        </svg>
      </button>
      {open && (
        <div id={panelId} className="cvm-panel">
          <h3>Portfolio</h3>
          <a className="cvm-item cvm-portfolio" href={portfolioPdf.file} download onClick={close}>
            <div>
              <b>{portfolioPdf.label}</b>
              <span>{portfolioPdf.description}</span>
            </div>
            <Icon name="download" />
          </a>
          <h3 className="cvm-sub">CV, choose a style</h3>
          {cvStyles.map((style) => (
            <a key={style.id} className="cvm-item" href={style.file} download onClick={close}>
              <div>
                <b>{style.label}</b>
                <span>{style.description}</span>
              </div>
              <Icon name="download" />
            </a>
          ))}
          <button type="button" className="cv-preview-link" onClick={() => { close(); openCvPreview(); }}>
            Preview before downloading
          </button>
        </div>
      )}
    </div>
  );
}

export default IvoryCvMenu;

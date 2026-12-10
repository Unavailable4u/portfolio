import { useCallback, useEffect, useState } from "react";
import { FiDownload, FiExternalLink, FiX } from "react-icons/fi";
import { cvStyles } from "../lib/cv";
import { CV_PREVIEW_EVENT } from "../lib/cvPreview";
import { useModal } from "../hooks/useModal";
import "./cvPreview.css";

function CvPreviewDialog({ startId, onClose }: { startId?: string; onClose: () => void }) {
  const panelRef = useModal(true, onClose);
  const [activeId, setActiveId] = useState(() => cvStyles.find((s) => s.id === startId)?.id ?? cvStyles[0].id);
  const active = cvStyles.find((s) => s.id === activeId) ?? cvStyles[0];
  // The hash asks the browser's PDF viewer to fit the page width and hide its own toolbar.
  const src = `${active.file}#view=FitH&toolbar=0&navpanes=0`;

  return (
    <div className="cvp-root">
      <div className="cvp-backdrop" onClick={onClose} aria-hidden="true" />
      <div ref={panelRef} className="cvp-panel" role="dialog" aria-modal="true" aria-label="CV preview" tabIndex={-1}>
        <header className="cvp-head">
          <div className="cvp-tabs" role="tablist" aria-label="CV style">
            {cvStyles.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={s.id === active.id}
                className={`cvp-tab${s.id === active.id ? " on" : ""}`}
                onClick={() => setActiveId(s.id)}
              >
                {s.label}
                {s.recommended && <span className="cvp-badge">Recommended</span>}
              </button>
            ))}
          </div>
          <div className="cvp-actions">
            <a className="cvp-btn primary" href={active.file} download>
              <FiDownload aria-hidden="true" /> Download
            </a>
            <a className="cvp-btn" href={active.file} target="_blank" rel="noopener noreferrer">
              <FiExternalLink aria-hidden="true" /> Open
            </a>
            <button type="button" className="cvp-close" onClick={onClose} aria-label="Close preview">
              <FiX aria-hidden="true" />
            </button>
          </div>
        </header>
        <p className="cvp-desc">{active.description}</p>
        <div className="cvp-frame">
          <object key={active.id} data={src} type="application/pdf" aria-label={`${active.label} CV, PDF`}>
            <div className="cvp-fallback">
              <p>Your browser cannot show PDFs inline. Use the buttons above to open or download this CV.</p>
            </div>
          </object>
        </div>
      </div>
    </div>
  );
}

/** Mounted once in App. Listens for openCvPreview() and shows the CV viewer over whichever theme is active. */
function CvPreviewHost() {
  const [state, setState] = useState<{ open: boolean; id?: string }>({ open: false });
  const close = useCallback(() => setState({ open: false }), []);

  useEffect(() => {
    const onOpen = (e: Event) => setState({ open: true, id: (e as CustomEvent<{ id?: string }>).detail?.id });
    window.addEventListener(CV_PREVIEW_EVENT, onOpen);
    return () => window.removeEventListener(CV_PREVIEW_EVENT, onOpen);
  }, []);

  return state.open ? <CvPreviewDialog startId={state.id} onClose={close} /> : null;
}

export default CvPreviewHost;

export interface CvStyle {
  id: string;
  label: string;
  description: string;
  file: string;
  /** The one to send when unsure. Shown first and marked in the menus and the preview. */
  recommended?: boolean;
}

/** Generated at build time by `npm run cv` into public/cv/. */
export const cvStyles: CvStyle[] = [
  {
    id: "signature",
    label: "Signature",
    description: "The full CV: every project explained, ATS-safe single column",
    file: "/cv/Sayad_CV.pdf",
    recommended: true,
  },
  { id: "classic", label: "Classic", description: "Two pages, single column, ATS-friendly", file: "/cv/Sayad_CV_Classic.pdf" },
  { id: "modern", label: "Modern", description: "Two pages, two columns, matches this site", file: "/cv/Sayad_CV_Modern.pdf" },
  { id: "academic", label: "Academic", description: "Two pages, research and honors first", file: "/cv/Sayad_CV_Academic.pdf" },
];

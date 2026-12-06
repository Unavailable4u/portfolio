import type { ResearchItem } from "../types";

// Kept deliberately brief: the full details are shared on request while the manuscript is under review.
export const research: ResearchItem[] = [
  {
    id: "rola-net",
    title: "RoLA-Net: A Lightweight Complex-Domain Architecture for Robust Automatic Modulation Classification Under Channel Impairments",
    authors: ["Shaikh Md Abu Ahad", "A.K.M Arib Labib", "S.M. Shuaib Islam Sayad"],
    highlightAuthor: "S.M. Shuaib Islam Sayad",
    venue: "Dept. of ETE, RUET",
    affiliation: "Department of Electronics and Telecommunication Engineering, RUET",
    status: "under-review",
    statusNote: "Manuscript currently under peer review.",
    summary:
      "A lightweight neural network that identifies the modulation scheme of a radio signal, built to run on small hardware and to hold up when channel conditions change.",
    stats: [
      { value: "23,971", label: "parameters" },
      { value: "61.07%", label: "mean accuracy, 5 seeds (±0.38)" },
      { value: "≈10×", label: "fewer parameters than CSPMNet at statistically equal accuracy" },
    ],
    links: [
      {
        kind: "mail",
        label: "Request the manuscript",
        url: "mailto:sayadssb@gmail.com?subject=RoLA-Net%20manuscript%20request",
      },
    ],
    keywords: ["Automatic modulation classification", "Lightweight deep learning", "Complex-valued networks", "Domain-shift robustness", "RadioML"],
  },
  {
    id: "xai-startup-screening-preprint",
    projectId: "xai-startup-screening",
    // VERIFY against https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7764839 before publishing:
    // title, author list and order, summary (paste the real abstract) and keywords.
    // They were filled in from the xai-startup-screening repo (README and CITATION.cff) because SSRN blocked automated access.
    title: "Explainable Artificial Intelligence for Startup Screening and Capital Allocation: A Bangladesh Pilot",
    authors: ["Md Emon Chowdhury", "S.M. Shuaib Islam Sayad", "Alvina Bhuiyan", "Fahmida Faiza", "Abul Hosen"],
    highlightAuthor: "S.M. Shuaib Islam Sayad",
    venue: "SSRN",
    status: "preprint",
    statusNote: "Preprint available on SSRN.",
    summary:
      "A pilot study of whether explainable AI can improve startup screening and simulated capital allocation in emerging-market venture ecosystems, using a Bangladesh startup dataset.",
    stats: [],
    links: [
      {
        kind: "paper",
        label: "Read on SSRN",
        url: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7764839",
      },
      { kind: "github", label: "Code", url: "https://github.com/Unavailable4u/xai-startup-screening" },
    ],
    keywords: ["Explainable AI", "Startup screening", "Capital allocation", "Venture capital", "Bangladesh"],
  },
];

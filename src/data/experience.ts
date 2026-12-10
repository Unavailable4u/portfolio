import type { ExperienceItem } from "../types";

// Current roles first, then past roles, each newest first.
export const experience: ExperienceItem[] = [
  {
    role: "Co-Founder & CEO",
    org: "Next Inc.",
    orgUrl: "https://www.wearenext.tech",
    location: "Rajshahi, Bangladesh · Pennsylvania, USA",
    dateRange: "Present",
    current: true,
    bullets: [
      "Co-founded an innovation lab and full-stack technology partner delivering web and app development, enterprise SaaS and AI/LLM solutions, with hubs in Rajshahi and Pennsylvania, USA.",
      "Run day-to-day operations for a three-person team shipping across AI, research and the web: MiniMe, the flagship multi-agent AI workspace, plus MiniLocker and SPHEREx Blink, both completed in 2026.",
      "Maintain the company's public record: project case studies, films on YouTube, a studio page with the team, and a careers page.",
    ],
    links: [
      { label: "Studio (team)", url: "https://www.wearenext.tech/studio.html" },
      { label: "Work", url: "https://www.wearenext.tech/work.html" },
      { label: "Website source", url: "https://github.com/akmariblabibruet-pixel/nextinc" },
    ],
  },
  {
    role: "Co-Founder & Lead Hardware Engineer",
    org: "MedSophia Maa42",
    orgUrl: "https://maa42.com",
    location: "Rajshahi, Bangladesh",
    dateRange: "April 2026 – Present",
    current: true,
    bullets: [
      "Building an AI-assisted maternal health platform for pregnancy and postpartum care that helps mothers track symptoms, recognise danger signs and know when to seek human medical support.",
      "Focused on safer care continuity beyond hospital visits, not on diagnosis.",
      "Lead the hardware for MaterniBot, the ESP32 voice-and-vision companion that extends the care app beyond the screen.",
    ],
    links: [
      { label: "Website", url: "https://maa42.com" },
      { label: "LinkedIn", url: "https://www.linkedin.com/company/maa42/" },
      { label: "Website source", url: "https://github.com/Unavailable4u/maa42" },
      { label: "App source", url: "https://github.com/shaikh-dotcom/Maa42" },
      { label: "MaterniBot source", url: "https://github.com/shaikh-dotcom/maternibot" },
    ],
  },
  {
    role: "Social Media Marketing Intern & Campus Ambassador",
    org: "International MUN",
    orgUrl: "https://www.internationalmun.org",
    location: "Noida, India (Remote)",
    dateRange: "February 2026 – Present",
    current: true,
    bullets: [
      "Drive global awareness of IMUN conferences and build a community of young leaders around diplomacy and the UN's Sustainable Development Goals.",
      "Represent IMUN as Campus Ambassador, teaching students the value of diplomacy and negotiation.",
      "Design and run social media campaigns promoting international conferences to universities and institutions worldwide.",
      "Use referral-based marketing and collaborate with mentors and delegates across a worldwide network.",
    ],
  },
  {
    role: "Machine Learning Intern",
    org: "CodeAlpha",
    orgUrl: "https://www.codealpha.tech",
    location: "Remote",
    dateRange: "June – July 2026",
    bullets: [
      "Built and evaluated supervised models (Logistic Regression, Decision Tree, Random Forest) for a credit-scoring system that predicts loan default risk.",
      "Developed a handwritten character recognition pipeline, applying deep learning to image classification.",
      "Completed the virtual internship with a certificate of completion.",
    ],
    links: [
      { label: "Verify certificate", url: "https://codealpha.tech/Certificate/Code-Verification.html" },
      { label: "Credit scoring", url: "https://github.com/Unavailable4u/CodeAlpha_CreditScoringModel" },
      { label: "Handwriting", url: "https://github.com/Unavailable4u/CodeAlpha_HandwrittenCharacterRecognition" },
    ],
  },
  {
    role: "Fundraising Intern, Project SEVA",
    org: "Pledge A Smile Foundation",
    orgUrl: "https://pledgeasmile.com",
    location: "Delhi, India (Remote)",
    dateRange: "November – December 2025",
    bullets: [
      "Appointed as a November Intern under the foundation's flagship initiative, Project SEVA, with fundraising as the primary responsibility.",
      "Worked remotely and reported progress to a reporting manager through regular daily and weekly updates.",
    ],
    links: [
      {
        label: "LinkedIn record",
        url: "https://www.linkedin.com/in/unavailable4u/overlay/VolunteerExperience/2041795029/treasury?profileId=ACoAAF19J-ABPH3fCQGXvMz82IQLpqwHpj0fAJU",
      },
    ],
  },
];

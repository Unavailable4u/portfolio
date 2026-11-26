import { lazy } from "react";
import type { ComponentType } from "react";

export interface LayoutDef {
  /** Used in the `?style=` URL parameter and for persistence. Keep it short and lowercase. */
  id: string;
  /** Shown in the switcher tooltip and the toast. */
  name: string;
  /** Page background. Also used for the mobile browser bar and while the layout loads. */
  themeColor: string;
  /** Tells the browser how to draw scrollbars and form controls. */
  colorScheme: "dark" | "light";
  Component: ComponentType;
}

/**
 * The portfolio styles that are live. The switcher cycles through this list in order, and it hides itself
 * while the list has a single entry (see LayoutSwitcher), so right now visitors only ever see Ivory.
 *
 * The other styles are parked in `parkedLayouts` below. To bring one back, move its entry into this array
 * (the order here is the order the switcher cycles through) and add its id to the allow-list in index.html.
 *
 * To add a brand-new style:
 *   1. Create src/layouts/<name>/<Name>Layout.tsx with a default-exported component.
 *      Render <LayoutSwitcher /> somewhere in its header so visitors can move on.
 *   2. Add an entry below. Use `lazy(() => import(...))` so its code and CSS only load when it is shown.
 *
 * All styles read the same content from src/data/, so they never drift apart.
 */
export const layouts: LayoutDef[] = [
  {
    id: "ivory",
    name: "Ivory",
    themeColor: "#f5f0e6",
    colorScheme: "light",
    Component: lazy(() => import("./ivory/IvoryLayout")),
  },
];

/** Styles that are built and type-checked but not offered to visitors for now. Nothing here is loaded. */
export const parkedLayouts: LayoutDef[] = [
  {
    id: "midnight",
    name: "Midnight",
    themeColor: "#0A0D12",
    colorScheme: "dark",
    Component: lazy(() => import("./midnight/MidnightLayout")),
  },
  {
    id: "gilded",
    name: "Gilded",
    themeColor: "#0a0908",
    colorScheme: "dark",
    Component: lazy(() => import("./gilded/GildedLayout")),
  },
  {
    id: "crimson",
    name: "Crimson",
    themeColor: "#0b0505",
    colorScheme: "dark",
    Component: lazy(() => import("./crimson/CrimsonLayout")),
  },
  {
    id: "ember",
    name: "Ember",
    themeColor: "#0d0907",
    colorScheme: "dark",
    Component: lazy(() => import("./ember/EmberLayout")),
  },
];

export const defaultLayout = layouts[0];

export function findLayout(id: string | null | undefined): LayoutDef | undefined {
  return layouts.find((l) => l.id === id);
}

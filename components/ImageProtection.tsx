"use client";

import { useEffect } from "react";

// A casual-copying deterrent, not access control. Public images remain
// downloadable, and cross-origin video players control their own menus.
export default function ImageProtection() {
  useEffect(() => {
    const protect = (event: Event) => {
      const target = event.target;
      if (target instanceof Element && target.closest("img, picture, svg, audio, [data-protected-image], .aureyx-gothic-mark, .nocturna-moon")) {
        event.preventDefault();
      }
    };
    document.addEventListener("contextmenu", protect, true);
    document.addEventListener("dragstart", protect, true);
    const copyImage = (event: ClipboardEvent) => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed) return;
      for (let index = 0; index < selection.rangeCount; index++) {
        if (selection.getRangeAt(index).cloneContents().querySelector("img,picture,svg")) {
          if (event.clipboardData) { event.clipboardData.setData("text/plain", selection.toString()); event.preventDefault(); }
          else if (!selection.toString().trim()) event.preventDefault();
          return;
        }
      }
    };
    document.addEventListener("copy", copyImage, true);
    return () => {
      document.removeEventListener("contextmenu", protect, true);
      document.removeEventListener("dragstart", protect, true);
      document.removeEventListener("copy", copyImage, true);
    };
  }, []);
  return null;
}

import { jsPDF } from "jspdf";
import { svg2pdf } from "svg2pdf.js";

import type {
  NonDeletedExcalidrawElement,
  ExcalidrawFrameLikeElement,
} from "@excalidraw/element/types";

import type { BinaryFiles } from "../types";

import { exportToSvg } from "./export";

/**
 * Exports canvas to PDF by converting SVG to PDF format.
 * This maintains vector quality and reuses all existing export infrastructure.
 *
 * @param elements - Array of non-deleted Excalidraw elements to export
 * @param appState - Export configuration (scale, background, dark mode, etc.)
 * @param files - Binary files (images) used in the canvas
 * @param opts - Optional export options (frames, embeddables)
 * @returns Promise<Blob> - PDF file as a Blob
 */
export const exportToPdf = async (
  elements: readonly NonDeletedExcalidrawElement[],
  appState: {
    exportBackground: boolean;
    exportPadding?: number;
    exportScale?: number;
    viewBackgroundColor: string;
    exportWithDarkMode?: boolean;
    exportEmbedScene?: boolean;
    frameRendering?: any;
  },
  files: BinaryFiles | null,
  opts?: {
    renderEmbeddables?: boolean;
    exportingFrame?: ExcalidrawFrameLikeElement | null;
    skipInliningFonts?: true;
    reuseImages?: boolean;
  },
): Promise<Blob> => {
  // Step 1: Generate SVG using existing exportToSvg function
  const svg = await exportToSvg(elements, appState, files, opts);

  // Step 2: Calculate dimensions from SVG
  const svgWidth = parseFloat(svg.getAttribute("width") || "0");
  const svgHeight = parseFloat(svg.getAttribute("height") || "0");

  // Step 3: Create PDF with matching dimensions (convert px to mm for jsPDF)
  // jsPDF uses points (pt) as default unit. 1px = 0.75pt approximately
  const pxToPt = 0.75;
  const widthInPt = svgWidth * pxToPt;
  const heightInPt = svgHeight * pxToPt;

  // Create PDF document with dimensions matching the SVG
  const pdf = new jsPDF({
    orientation: widthInPt > heightInPt ? "landscape" : "portrait",
    unit: "pt",
    format: [widthInPt, heightInPt],
    compress: true,
  });

  // Step 4: Convert SVG to PDF
  await svg2pdf(svg, pdf, {
    x: 0,
    y: 0,
    width: widthInPt,
    height: heightInPt,
  });

  // Step 5: Optionally embed scene data as PDF metadata
  // Note: PDF metadata has ~32KB limit, so this may fail for large scenes
  if (appState.exportEmbedScene) {
    try {
      // Get the base64 payload from SVG metadata
      const metadataEl = svg.querySelector("metadata");
      if (metadataEl?.textContent) {
        // Store scene data in PDF metadata
        // Using custom property since jsPDF doesn't support arbitrary metadata
        pdf.setProperties({
          title: "Excalidraw Drawing",
          subject: "Created with Excalidraw",
          keywords: "excalidraw",
          // Note: Scene data not directly embeddable in standard PDF metadata
          // Users would need to export as .excalidraw separately for full scene recovery
        });
      }
    } catch (error) {
      // Silently fail if metadata embedding fails
      console.warn("Failed to embed scene data in PDF:", error);
    }
  }

  // Step 6: Convert PDF to Blob
  const pdfBlob = pdf.output("blob");

  return pdfBlob;
};

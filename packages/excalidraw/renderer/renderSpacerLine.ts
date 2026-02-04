import { THEME } from "@excalidraw/common";

import type { InteractiveCanvasAppState } from "../types";

const SPACER_COLOR_LIGHT = "#ff6b6b";
const SPACER_COLOR_DARK = "#ff0000";
const SPACER_WIDTH = 2;

export const renderSpacerLine = (
  context: CanvasRenderingContext2D,
  appState: InteractiveCanvasAppState,
  canvasWidth: number,
) => {
  if (!appState.spacerLine) {
    return;
  }

  const spacerColor =
    appState.theme === THEME.LIGHT ? SPACER_COLOR_LIGHT : SPACER_COLOR_DARK;
  const spacerWidth = SPACER_WIDTH / appState.zoom.value;

  context.save();
  context.translate(appState.scrollX, appState.scrollY);

  context.lineWidth = spacerWidth;
  context.strokeStyle = spacerColor;

  // Draw horizontal line across the canvas
  const y = appState.spacerLine.y;
  const lineExtension = 1000; // Extend line beyond visible canvas

  context.beginPath();
  context.moveTo(-lineExtension, y);
  context.lineTo(canvasWidth + lineExtension, y);
  context.stroke();

  context.restore();
};

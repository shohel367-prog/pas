"use strict";

const PLANE_COUNT = 17;
const CHARACTERS_PER_PLANE = 0x10000;
const CHUNK_SIZE = 4096;

const planeGrid = document.querySelector("#plane-grid");
const characterGrid = document.querySelector("#character-grid");
const planeTitle = document.querySelector("#plane-title");
const planeRange = document.querySelector("#plane-range");
const renderStatus = document.querySelector("#render-status");

let renderToken = 0;

function formatCodePoint(codePoint) {
  return `U+${codePoint.toString(16).toUpperCase().padStart(4, "0")}`;
}

function createPlaneButton(planeNumber) {
  const start = planeNumber * CHARACTERS_PER_PLANE;
  const end = start + CHARACTERS_PER_PLANE - 1;
  const button = document.createElement("button");
  const number = document.createElement("span");
  const range = document.createElement("span");

  button.className = "plane-button";
  button.type = "button";
  button.dataset.plane = String(planeNumber);
  button.setAttribute("aria-pressed", "false");
  button.setAttribute(
    "aria-label",
    `Plane ${planeNumber}, ${formatCodePoint(start)} through ${formatCodePoint(end)}`,
  );

  number.className = "plane-number";
  number.textContent = `Plane ${planeNumber}`;

  range.className = "plane-range";
  range.textContent = `${formatCodePoint(start)}–${formatCodePoint(end)}`;

  button.append(number, range);
  button.addEventListener("click", () => selectPlane(planeNumber));

  return button;
}

function createCharacterCell(codePoint) {
  const cell = document.createElement("div");
  const glyph = document.createElement("span");
  const code = document.createElement("span");
  const codePointText = formatCodePoint(codePoint);

  cell.className = "character-cell";
  cell.title = codePointText;

  glyph.className = "character-glyph";
  glyph.textContent = String.fromCodePoint(codePoint);
  glyph.setAttribute("aria-hidden", "true");

  code.className = "character-code";
  code.textContent = codePointText;

  cell.setAttribute("aria-label", `${codePointText}, character ${glyph.textContent}`);
  cell.append(glyph, code);

  return cell;
}

function renderChunk(planeNumber, startOffset, token) {
  if (token !== renderToken) {
    return;
  }

  const fragment = document.createDocumentFragment();
  const planeStart = planeNumber * CHARACTERS_PER_PLANE;
  const chunkEnd = Math.min(startOffset + CHUNK_SIZE, CHARACTERS_PER_PLANE);

  for (let offset = startOffset; offset < chunkEnd; offset += 1) {
    fragment.append(createCharacterCell(planeStart + offset));
  }

  characterGrid.append(fragment);
  renderStatus.textContent = `Showing ${chunkEnd.toLocaleString()} of ${CHARACTERS_PER_PLANE.toLocaleString()} characters`;

  if (chunkEnd < CHARACTERS_PER_PLANE) {
    window.setTimeout(
      () => renderChunk(planeNumber, chunkEnd, token),
      0,
    );
  } else {
    renderStatus.textContent = `${CHARACTERS_PER_PLANE.toLocaleString()} characters displayed`;
  }
}

function selectPlane(planeNumber) {
  const start = planeNumber * CHARACTERS_PER_PLANE;
  const end = start + CHARACTERS_PER_PLANE - 1;
  const planeButtons = planeGrid.querySelectorAll(".plane-button");

  renderToken += 1;
  characterGrid.replaceChildren();
  planeTitle.textContent = `Plane ${planeNumber}`;
  planeRange.textContent = `${formatCodePoint(start)}–${formatCodePoint(end)}`;
  renderStatus.textContent = "Rendering characters…";

  for (const button of planeButtons) {
    button.setAttribute(
      "aria-pressed",
      String(Number(button.dataset.plane) === planeNumber),
    );
  }

  renderChunk(planeNumber, 0, renderToken);
}

for (let planeNumber = 0; planeNumber < PLANE_COUNT; planeNumber += 1) {
  planeGrid.append(createPlaneButton(planeNumber));
}

selectPlane(0);

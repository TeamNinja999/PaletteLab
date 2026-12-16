"use strict";

const $ = id => document.getElementById(id);
const paths = {
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  moon: "M21 14A9 9 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z",
  shield: "M12 2Q8 5 4 5v6q0 7 8 11 8-4 8-11V5q-4 0-8-3ZM8.5 12l2.5 2.5 5-5",
  open: "M2 18V6q0-2 2-2h5l3 3h7q2 0 2 2M2 18l3-7h18l-3 9H4q-2 0-2-2Z",
  sliders: "M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
  code: "M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16",
  image: "M3 3h18v18H3ZM3 18l6-6 4 4 3-3 5 5M16 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  copy: "M9 9h12v12H9ZM5 15H3V3h12v2",
  pipette: "M13 6l5 5M13 8 4 17 3 21l4-1 9-9m-2-4 4-4q3-2 3 3l-4 4",
  x: "M6 6l12 12M6 18 18 6"
};

function icon(key) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS(svg.namespaceURI, "path");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("viewBox", "0 0 24 24");
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "1.8");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  path.setAttribute("d", paths[key]);
  svg.append(path);
  return svg;
}
document.querySelectorAll("[data-icon]").forEach(el => el.replaceWith(icon(el.dataset.icon)));

const stage = $("stage");
const formats = document.querySelectorAll(".formats button");
let picture, points, base, values, format = "HEX", request = 0, timer;

function notify(message) {
  clearTimeout(timer);
  $("toast").textContent = message;
  timer = setTimeout(() => $("toast").textContent = "", 3000);
}

async function copy(text, message) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.append(area);
    area.select();
    try {
      if (!document.execCommand("copy")) throw new Error();
    } catch {
      return notify("Clipboard unavailable. Try Export CSS.");
    } finally {
      area.remove();
    }
  }
  notify(message);
}

function render() {
  const count = +$("count").value;
  const mode = $("mode").value;
  const extracted = mode === "image";
  const colors = extracted ? extract(points, count) : harmony(base, count, mode);
  colors.sort((a, b) => oklab(a)[0] - oklab(b)[0]);
  values = colors.map(color => formatColor(color, format));
  $("total").textContent = count;
  $("paletteTitle").textContent = extracted ? "Extracted palette" : $("mode").selectedOptions[0].text;
  $("hint").textContent = extracted ? "Click image to pick a color" : "Click image to set base color";
  $("info").textContent = !extracted ? "Base " + formatColor(base, "HEX")
    : colors.length < count ? colors.length + " distinct " + (colors.length === 1 ? "color" : "colors") + " found"
    : "Click a swatch to copy";
  const list = $("swatches");
  list.style.setProperty("--n", colors.length);
  list.style.setProperty("--cols", colors.length > 4 ? Math.ceil(colors.length / 2) : colors.length);
  list.classList.toggle("long", format !== "HEX");
  list.classList.toggle("dense", colors.length > 6);
  list.replaceChildren();
  colors.forEach((color, index) => {
    const button = document.createElement("button");
    button.className = "swatch";
    const chip = document.createElement("span");
    chip.style.background = formatColor(color, "HEX");
    chip.append(icon("copy"));
    const value = values[index];
    button.title = "Copy " + value;
    button.setAttribute("aria-label", button.title);
    const label = format === "HEX" ? value : value.slice(4, -1).replaceAll(", ", "\n");
    button.append(chip, label);
    button.onclick = () => copy(value, "Copied " + value);
    list.append(button);
  });
}

function pick(event) {
  const rect = picture.getBoundingClientRect();
  const x = Math.floor((event.clientX - rect.left) * picture.width / rect.width);
  const y = Math.floor((event.clientY - rect.top) * picture.height / rect.height);
  const pixel = picture.getContext("2d").getImageData(x, y, 1, 1).data;
  if (!pixel[3]) return null;
  return [...pixel.slice(0, 3)];
}

function showImage(canvas, name, demo) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const next = histogram(ctx.getImageData(0, 0, canvas.width, canvas.height).data);
  if (!next.length) return notify("No visible colors found. Choose another image.");
  points = next;
  base = extract(points, 6)[0];
  canvas.id = "picture";
  canvas.setAttribute("aria-label", "Select a pixel to pick its color");
  $("picture").replaceWith(canvas);
  picture = canvas;
  $("name").textContent = name;
  $("name").title = name;
  $("dimensions").textContent = canvas.width + " × " + canvas.height + " px";
  $("sample").hidden = !demo;
  $("restore").hidden = demo;
  stage.classList.toggle("custom", !demo);
  $("mode").value = "image";
  $("tip").hidden = true;
  canvas.onpointermove = event => {
    const color = pick(event);
    const tip = $("tip");
    tip.hidden = !color;
    if (!color) return;
    const rect = stage.getBoundingClientRect();
    tip.textContent = formatColor(color, "HEX");
    tip.style.setProperty("--pixel", tip.textContent);
    tip.style.left = Math.min(rect.width - tip.offsetWidth - 6, event.clientX - rect.left + 12) + "px";
    tip.style.top = Math.max(5, event.clientY - rect.top - 40) + "px";
  };
  canvas.onpointerleave = () => $("tip").hidden = true;
  canvas.onclick = event => {
    const color = pick(event);
    if (!color) return notify("That pixel is transparent.");
    base = color;
    if ($("mode").value === "image") {
      const value = formatColor(color, format);
      copy(value, "Copied " + value);
    } else render();
  };
  render();
}

function sample() {
  request++;
  const canvas = document.createElement("canvas");
  canvas.width = 1440;
  canvas.height = 600;
  drawSample(canvas);
  showImage(canvas, "riviera.png", true);
}

async function loadImage(file) {
  const id = ++request;
  if (!file || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return notify("Choose one JPEG, PNG or WebP image.");
  }
  if (file.size > 40000000) return notify("Choose an image up to 40 MB.");
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
    if (id !== request) return;
    if (bitmap.width * bitmap.height > 32000000) return notify("Choose an image up to 32 megapixels.");
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    canvas.getContext("2d", { willReadFrequently: true }).drawImage(bitmap, 0, 0);
    showImage(canvas, file.name, false);
  } catch {
    if (id === request) notify("Could not read that image. Try a different file.");
  } finally {
    bitmap?.close();
  }
}

function setFormat(value) {
  format = value;
  formats.forEach(button => button.setAttribute("aria-pressed", button.textContent === format));
  render();
}
formats.forEach(button => button.onclick = () => setFormat(button.textContent));
$("count").oninput = render;
$("mode").onchange = render;
$("reset").onclick = () => {
  $("count").value = 6;
  $("mode").value = "image";
  base = extract(points, 6)[0];
  setFormat("HEX");
};
$("copy").onclick = () => copy(values.join("\n"), "Copied " + values.length + " colors");
$("download").onclick = () => {
  const a = document.createElement("a");
  const blob = new Blob([cssVariables(values)], { type: "text/css;charset=utf-8" });
  a.href = URL.createObjectURL(blob);
  a.download = "palette.css";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
};
$("choose").onclick = () => $("picker").click();
$("picker").onchange = event => {
  if (event.target.files.length) loadImage(event.target.files[0]);
  event.target.value = "";
};
$("restore").onclick = sample;

window.ondragover = event => {
  event.preventDefault();
  $("drop").classList.add("drag");
};
window.ondragleave = event => {
  if (!event.relatedTarget) $("drop").classList.remove("drag");
};
window.ondrop = event => {
  event.preventDefault();
  $("drop").classList.remove("drag");
  const files = event.dataTransfer.files;
  loadImage(files.length === 1 ? files[0] : null);
};
window.onpaste = event => {
  const files = event.clipboardData.files;
  if (files.length) loadImage(files.length === 1 ? files[0] : null);
};
$("help").onclick = () => $("guide").showModal();
$("theme").onclick = () => {
  const light = document.documentElement.classList.toggle("light");
  $("theme").replaceChildren(icon(light ? "moon" : "sun"));
  $("theme").setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
};
sample();

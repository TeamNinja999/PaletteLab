"use strict";

// An original coastal scene drawn in the browser, including when offline.
function drawSample(canvas) {
  const c = canvas.getContext("2d", { willReadFrequently: true });
  let seed = 983;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function paint(color, path) {
    c.fillStyle = color;
    c.fill(new Path2D(path));
  }
  function oval(color, x, y, rx, ry, tilt = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, tilt, 0, 2 * Math.PI);
    c.fill();
  }
  function box(color, x, y, w, h) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function wash(top, bottom, start, end) {
    const g = c.createLinearGradient(0, start, 0, end);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    box(g, 0, start, 1440, end - start);
  }
  const cream = "#fff1ce", navy = "#192446", ink = "#11203b", coral = "#ed6854";
  wash("#a29adb", "#ffd4bd", 0, 315);
  oval("#ffe7ae", 877, 157, 94, 94);
  for (const [x, y, w] of [[90,82,170],[420,156,205],[1075,115,155],[955,193,65],[600,69,84]]) {
    oval("#ffe2d5", x, y, w, 5);
    for (let i = 0; i < 9; i++) oval("#ffe2d5", x + (rand() - .5) * w * 1.4, y - 4, w * .17, rand() * 16 + 3);
  }
  paint("#ae88b6", "M0 148L221 55 303 84 447 180 493 169 647 247 716 245 843 299 926 309 0 338Z");
  paint("#766eaa", "M0 127L314 164 381 225 492 222 571 261 642 275 693 303 753 316H0Z");
  paint("#605b94", "M1440 136L1294 211 1192 218 1118 264 1056 272 1000 312H1440Z");
  paint("#344c78", "M1440 174L1267 241 1221 282 1156 291 1085 319 1440 344Z");
  wash("#237fa4", "#3cc8c5", 311, 600);
  for (let i = 0; i < 900; i++) {
    const x = rand() * 1440, y = 312 + rand() * 288;
    box(rand() > .5 ? "#98f1dc53" : "#18477539", x, y, 2 + rand() * 70, 1 + rand() * 2);
  }
  for (let i = 0; i < 136; i++) {
    const y = rand() * 152;
    box("#fff3c493", 858 + (rand() + rand() - 1) * (60 + y * .48), 312 + y, 4 + rand() * 33, 1 + rand() * 2);
  }

  // Cliffside village with terracotta roofs, shutters and cypress trees.
  paint("#284463", "M0 0L128 8 320 142 464 253 593 319 689 362 454 367 316 463 0 523Z");
  paint("#bd6367", "M0 178L305 222 451 286 582 353 536 391 396 391 321 470 0 566Z");
  paint("#733e62", "M0 305L421 317 346 439 197 453 170 521 0 562Z");
  function house(x, y, w, h) {
    const facade = [cream, "#ffc27e", "#f99473", "#ffddae"][Math.floor(rand() * 4)];
    box("#8f4d65", x, y, w, h);
    box(facade, x + w * .28, y, w * .72, h);
    box("#bd4c4a", x - 3, y - 7, w + 6, 9);
    box(coral, x + w * .26, y - 7, w * .78, 8);
    for (let row = 8; row < h - 11; row += 20) {
      for (let j = .38; j < .92; j += .25) box(navy, x + w * j, y + row, w * .095, 11);
    }
  }
  for (let i = 0; i < 24; i++) {
    const x = 20 + rand() * 508;
    oval("#15434b", x, x * .49 + 32, 8 + rand() * 9, 30 + rand() * 55);
  }
  for (let row = 0; row < 4; row++) {
    for (let x = 10; x < 543 - row * 77; x += 62) {
      const y = 28 + x * .49 + row * 74 + rand() * 25;
      house(x, y, 65 + rand() * 23, Math.min(82 + rand() * 20, 382 - y));
    }
  }
  box(cream, 348, 125, 45, 129);
  box("#de827c", 348, 125, 13, 129);
  oval("#288995", 370, 124, 22, 27);
  box("#ffce81", 344, 125, 53, 7);
  box(navy, 369, 143, 11, 23);
  oval(navy, 374.5, 143, 5.5, 6);
  paint("#194350", "M0 270L253 375 312 394 398 376 469 393 418 407 392 457 310 480 277 525 0 577Z");
  paint("#524264", "M365 404L416 399 411 439 368 451 344 473 310 480Z");
  paint("#de8169", "M416 399L429 403 418 418 411 439Z");
  for (let i = 0; i < 55; i++) {
    const x = 364 + rand() * 230;
    box("#ffce9c65", x, 404 + rand() * 35, rand() * 32, 2);
  }
  function sail(x, y, scale) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    oval("#11466885", 0, 9, 57, 4);
    paint(navy, "M-53 0H51L34 9H-39Z");
    paint(cream, "M-4 -131V-8H-48Z");
    paint("#ffd1a2", "M2 -98L48 -8H2Z");
    box(ink, -2, -134, 2, 134);
    c.restore();
  }
  sail(1038, 471, 1);
  sail(724, 390, .42);
  sail(1157, 368, .27);
  for (const [x,y] of [[691,145],[635,107],[736,102],[780,149]]) {
    c.save();
    c.translate(x,y);
    paint(navy, "M-20 -7Q-8 -8 0 0Q8 -10 20 -10Q8 -5 0 5Z");
    c.restore();
  }
  // Dark foliage frames the water.
  paint(ink, "M1440 40Q1342 189 1339 408L1296 542 1359 533Q1357 232 1440 174Z");
  paint(ink, "M1440 0H1392Q1391 87 1230 121Q1347 118 1398 88Z");
  for (let i = 0; i < 65; i++) {
    const x = 1105 + rand() * 400;
    oval(rand() > .35 ? ink : "#15354a", x, 10 + rand() * 81 + (x - 1250) * .12, rand() * 103 + 14, rand() * 32 + 9);
  }
  for (const side of [0, 1440]) {
    for (let i = 0; i < 450; i++) {
      const d = rand() * (side ? 347 : 470);
      const x = side ? side - d : d, y = 390 + d * .5 + rand() * 215;
      oval(rand() > .45 ? ink : "#153952", x, y, 12, rand() * 46 + 10, rand() * 3);
    }
    for (let i = 0; i < 80; i++) {
      const d = rand() * 304, x = side ? side - d : d, y = 425 + d * .53 + rand() * 135;
      for (let j = 0; j < 8; j++) oval(["#cc3764","#fd7773","#fc505e"][j % 3], x + rand() * 42, y + rand() * 27, 4 + rand() * 8, 6, rand() * 3);
    }
  }
}

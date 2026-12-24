// Two responsive compositions share the same seeded pen strokes.
const fs = require("node:fs");
function coast(wide = false) {
  const gap = wide ? 480 : 0;
  let seed = 711,
    R = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    r = (a, b) => +(a + R() * (b - a)).toFixed(1);
  const green = "#3A5F58",
    cream = "#F7F1EA",
    clay = "#ca7453";
  const start =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
    (720 + gap) +
    ' 205"><g stroke="' +
    green +
    '" stroke-linecap="round" stroke-linejoin="round" fill="none">';
  let art = "",
    moving = "",
    glints = "";
  const p = (d, w = 1.4, f = "none", s = green) => {
    const path =
      '<path d="' +
      d +
      '"' +
      (s !== green ? ' stroke="' + s + '"' : "") +
      ' stroke-width="' +
      w +
      '"' +
      (f !== "none" ? ' fill="' + f + '"' : "") +
      "/>";
    if (s === clay) glints += path;
    else art += path;
  };
  const l = (x, y, x2, y2, w = 1.4) =>
    p("M" + x + " " + y + " L" + x2 + " " + y2, w);
  const g = (x, y, s = 1) => {
      art += '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">';
    },
    end = () => {
      art += "</g>";
    };
  p(
    "M-1 88q25 3 33 8t29 4l9 5 19 1 8 4 25-1 15 5 40 8 15 4 23 1 23 4 47 1 24 4 9 4H-2Z",
    1.25,
    cream,
  );
  for (let i = 0; i < 106; i++) {
    let x = r(0, 213),
      y = r(98 + x * 0.164, 139);
    l(x, y, x + r(1, 13), y + r(0, 2), r(0.4, 1.2));
  }
  for (let x = -5; x < 148;) {
    let w = r(5, 17),
      y = r(100 + x * 0.17, 130 + x * 0.04);
    p("M" + x + " 140V" + y + "h" + w + "V140", 1.55, cream);
    l(x + w - 3, y, x + w - 3, 138, 1.8);
    for (let a = x + 2; a < x + w - 4; a += 4)
      for (let b = y + 4; b < 138; b += 6) l(a, b, a, b + 1.6, 1.5);
    x += w;
  }
  g(gap, 0);
  p("M516 141l42-6 35-10 15-1 10-5 15-2 40-15 55-5v45Z", 1.25, cream);
  for (let i = 0; i < 55; i++) {
    let x = r(602, 715),
      y = r(128 - (x - 602) * 0.15, 140);
    l(x, y, x + r(3, 9), y - 2, r(0.6, 1.4));
  }
  end();
  for (let x = -10; x < 720 + gap;) {
    let w = r(12, 120);
    l(x, 141 + r(-0.5, 0.5), x + w, 141, r(1.2, 1.9));
    x += w + r(2, 9);
  }
  for (let i = 0; i < (wide ? 228 : 133); i++) {
    let x = r(0, 720 + gap),
      y = r(145, 202);
    p(
      "M" + x + " " + y + "q" + r(3, 9) + " -1 " + r(10, 43) + " 0",
      r(0.65, 1.6),
      "none",
      x > 180 && x < 260 && R() < 0.75 ? clay : green,
    );
  }
  function sail(x, y, s) {
    const bg = art;
    art = "";
    g(x, y, s);
    p("M-55 -14Q-6 -10 48 -14L36 -2Q5 3 -37 -1Z", 2, cream);
    p("M-50 -10Q-24 -4 44 -10L36 -2Q8 1 -37 -2Z", 1.1, green);
    p(
      "M-12 -13l6 -6h21l8 6M4 -14V-120l-52 106M5 -115l38 102M3 -120l-10 4 10 1",
      1.8,
    );
    p(
      "M0 -106Q-19 -58 -45 -22Q-27 -26 -1 -22ZM8 -100Q18 -57 36 -27L8 -22Z",
      1.85,
      cream,
    );
    p(
      "M-41 -25Q-16 -31 -3 -25M-36 -31l33 -4M-5 -28l2 -61M11 -25v-55M11 -30l21 -2M-36 -24Q-22 -49 -13 -57",
      1.1,
    );
    for (let a = -38; a < -3; a += 4) l(a, -25, a + 6, -32, 1);
    for (let i = 0; i < 22; i++) {
      let k = r(-39, 30),
        h = r(4, 25);
      l(k, h, k + r(6, 26), h + r(-1.5, 1), r(0.9, 2.3));
    }
    end();
    moving +=
      '<g class="boat ' + (s < 1 ? "far" : "near") + '">' + art + "</g>";
    art = bg;
  }
  sail(308, 150, 0.44);
  sail(421 + gap * 0.24, 167, 1.06);
  if (wide) {
    sail(855, 150, 0.61);
    p("M665 149q48 5 94 -2l-13 9h-67Z", 1.5, green);
    p(
      "M686 147l6 -12h26l8 13M700 135v-16l8 3-8 1M688 137h34M682 143h-8v5M693 145l3 -5h7v5Z M706 140h10l5 5h-15Z",
      1.7,
    );
    for (let i = 0; i < 15; i++) {
      let x = r(667, 736),
        y = r(160, 174);
      l(x, y, x + r(4, 21), y + 0.4, r(0.6, 1.8));
    }
  }
  function birds(x, y, s) {
    const bg = art;
    art = "";
    g(x, y, s);
    p("M-15 -3Q-4 -4 0 4Q4 -6 17 -8Q4 -4 0 7Q-7 -1 -15 -3Z", 1.3, green);
    end();
    moving += '<g class="gull">' + art + "</g>";
    art = bg;
  }
  birds(276, 44, 0.83);
  birds(322, 25, 0.61);
  birds(342, 56, 0.48);
  birds(82, 54, 0.54);
  if (wide) {
    birds(775, 69, 0.66);
    birds(722, 54, 0.49);
    birds(876, 61, 0.45);
  }
  g(gap, 0);
  p("M497 156l8-4h104v7H509Z M547 149l102-7h80v11H545Z", 2, green);
  for (let i = 0; i < 38; i++) {
    let x = r(532, 726);
    l(x, 154, x + r(3, 12), 158, 1.9);
  }
  for (let i = 0; i < 59; i++) {
    let x = r(559, 726),
      y = r(162, 193);
    l(x, y, x + r(3, 30), y + r(-1.2, 1.2), r(0.7, 2.9));
  }
  for (let a = 0; a < 4; a++) {
    let x = 533 + a * 51,
      y = 150 - a * 1.3;
    g(x, y, 1);
    p(
      "M-28 -20L-7 -29L0 -32L9 -28L29 -21Q26 -17 21 -20Q13 -16 8 -20Q3 -16 -3 -20Q-8 -16 -15 -20Q-23 -16 -28 -20Z",
      1.6,
      cream,
    );
    p("M-15 -20L0 -32L-4 -20ZM7 -20L2 -31L20 -20Z", 1, green);
    l(0, -18, 0, 0, 2.8);
    p("M-14 -2l-3 -9m1 5h9v6M6 -2v-5h8l2 -5M13 -6v6", 2);
    end();
  }
  function palm(x, y, s) {
    g(x, y, s);
    p("M-4 0 Q5 -58 -18 -103 L-14 -106 Q7 -62 5 0Z", 1.8, cream);
    for (let j = 0; j < 97; j += 3) {
      let a = -0.0022 * j * j + 0.048 * j;
      l(a - 1, -j, a + 4 - 0.02 * j, -j - 2, r(1.1, 2.3));
    }
    g(-16, -104);
    for (let [dx, dy, h] of [
      [-61, 27, 33],
      [-45, 42, 22],
      [-30, 49, 15],
      [-69, 5, 34],
      [-42, -22, 20],
      [45, -13, 25],
      [65, 9, 31],
      [56, 27, 21],
      [24, 42, 14],
      [6, -35, 6],
      [-22, -38, 6],
    ]) {
      let line = "M0 0";
      for (let j = 1; j < 31; j++) {
        let u = j / 30,
          X = dx * u,
          Y = dy * u - 4 * h * u * (1 - u);
        line += " L" + X + " " + Y;
        let len = Math.sin(Math.PI * u) * r(5, 19);
        p(
          "M" +
            X +
            " " +
            Y +
            " q" +
            Math.sign(dx) * len * 0.36 +
            " " +
            len * 0.38 +
            " " +
            Math.sign(dx) * len * 0.42 +
            " " +
            len,
          r(1, 2.6),
        );
      }
      p(line, 2.2);
    }
    end();
    end();
  }
  palm(712, 150, 0.74);
  palm(646, 150, 1);
  end();
  const tidy = (s) => s.replace(/(\.\d{2})\d+/g, "$1");
  const name = wide ? "wide" : "small";
  // Combine consecutive pen strokes into compound paths. Separate islands
  // for fills and transformations preserve the original drawing order.
  art = art.replace(
    /(?:<path d="[^"]+" stroke-width="[.0-9]+"\/>){2,}/g,
    (group) => {
      const byWidth = new Map();
      for (const [, d, w] of group.matchAll(
        /<path d="([^"]+)" stroke-width="([.0-9]+)"\/>/g,
      )) {
        byWidth.set(w, (byWidth.get(w) || "") + d);
      }
      return Array.from(
        byWidth,
        ([w, d]) => '<path d="' + d + '" stroke-width="' + w + '"/>',
      ).join("");
    },
  );
  fs.writeFileSync("public/" + name + ".svg", tidy(start + art + "</g></svg>"));
  return tidy('<g class="glint">' + glints + "</g>" + moving);
}
fs.writeFileSync(
  "data/harbour.json",
  JSON.stringify({ small: coast(), wide: coast(true) }),
);

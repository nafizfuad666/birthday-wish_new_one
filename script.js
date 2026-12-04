// Default stylized SVG placeholder images
function makePlaceholder(label, bg1, bg2, emoji) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="560">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/>
    </linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <text x="50%" y="46%" text-anchor="middle" font-size="78">${emoji}</text>
    <text x="50%" y="60%" text-anchor="middle" fill="#fff7eb" font-family="Georgia,serif" font-size="24">${label}</text>
    <text x="50%" y="67%" text-anchor="middle" fill="#ffe6cc" font-family="Georgia,serif" font-size="14" opacity="0.85">Upload your photo in Customize</text>
  </svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

const defaultData = {
  greeting: "Happy Birthday, Love",
  heading: "Happy Birthday, My Favourite Person",
  letter: `My love,\n\nHappy Birthday! I don't think I say it enough, but I'm truly grateful to have you in my life.\n\nI love the little things about us — the random conversations, the laughs, the way you know when something is wrong with me, and how even a simple message from you can make my day brighter.\n\nBeing with you has taught me that love isn't always about grand gestures. Sometimes, it's just having someone who listens, cares, stays, and makes ordinary days feel extraordinary.\n\nI hope this new year of your life brings you endless peace, joy, and everything your heart wishes for. I love you, I choose you, and I'm so happy that it's you.`,
  signature: "Always yours, ♡",
  tenThings: [
    ["Your smile", "It can make even an ordinary day feel better."],
    ["The way you care", "You notice the little things that others might miss."],
    ["Your laugh", "Easily one of my favourite sounds in the world."],
    ["Your patience", "Thank you for understanding me, even when I'm difficult."],
    ["Our conversations", "From the most serious talks to the most ridiculous ones."],
    ["The way you make me feel", "Loved, understood, and completely myself."],
    ["Your little habits", "The tiny things you do that I've secretly grown attached to."],
    ["Your hugs", "Somehow, everything feels a little better in your arms."],
    ["The memories we make", "Even the simplest moments become special with you."],
    ["You", "Simply because you're you, and that is more than enough."]
  ],
  photos: [
    makePlaceholder("Favourite Smile", "#7b1e3a", "#3d0d1d", "🌹"),
    makePlaceholder("Golden Sunset", "#9c3d28", "#4d1a10", "🌅"),
    makePlaceholder("Sweetest Memory", "#5d2a42", "#28111d", "📸"),
    makePlaceholder("Forever Home", "#7c1919", "#380909", "❤️")
  ]
};

let giftData = JSON.parse(localStorage.getItem("birthdayMailData_v1") || "null") || defaultData;

function renderGift() {
  document.getElementById("hub-greeting").textContent = giftData.greeting;
  document.getElementById("letter-heading").textContent = giftData.heading;
  document.getElementById("letter-content").textContent = giftData.letter;
  document.getElementById("letter-signature").textContent = giftData.signature;

  const listEl = document.getElementById("ten-things-list");
  listEl.innerHTML = giftData.tenThings
    .map(([title, desc]) => `<li><strong>${title}</strong> — ${desc}</li>`)
    .join("");

  giftData.photos.forEach((src, i) => {
    const el = document.getElementById(`mem-img-${i}`);
    if (el) el.src = src;
  });
  document.getElementById("hub-polaroid-img").src = giftData.photos[0];
  document.getElementById("collage-img-1").src = giftData.photos[1];
  document.getElementById("collage-img-2").src = giftData.photos[2];

  // Fill drawer inputs
  document.getElementById("in-greeting").value = giftData.greeting;
  document.getElementById("in-heading").value = giftData.heading;
  document.getElementById("in-letter").value = giftData.letter;
  document.getElementById("in-sign").value = giftData.signature;
}

function showView(viewId) {
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.getElementById(viewId).classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openEnvelope() {
  launchConfetti(45);
  showView("view-hub");
}

/* ================= CANDLE WISH ================= */
let candleLit = true;
function toggleCandle() {
  const flame = document.getElementById("candle-flame");
  const hint = document.getElementById("candle-hint");
  if (candleLit) {
    flame.classList.add("out");
    candleLit = false;
    hint.textContent = "🎉 Happy Birthday!! May every single wish come true! (Tap cake to relight)";
    launchConfetti(110);
    playMelody(0);
  } else {
    flame.classList.remove("out");
    candleLit = true;
    hint.textContent = "Close your eyes, make a wish, and tap the candle to blow it out!";
  }
}

/* ================= WEB AUDIO MUSIC BOX ================= */
let audioCtx = null;
let melodyTimer = null;
let activeTrack = -1;

const melodies = [
  {
    name: "Now Playing: Happy Birthday 🎂",
    tempo: 360,
    notes: [
      261.6, 261.6, 293.7, 261.6, 349.2, 329.6, 0,
      261.6, 261.6, 293.7, 261.6, 392.0, 349.2, 0,
      261.6, 261.6, 523.3, 440.0, 349.2, 329.6, 293.7, 0,
      466.2, 466.2, 440.0, 349.2, 392.0, 349.2, 0
    ]
  },
  {
    name: "Now Playing: Perfect Evening Waltz 🌙",
    tempo: 420,
    notes: [
      329.6, 392.0, 440.0, 392.0, 329.6, 293.7,
      329.6, 392.0, 523.3, 493.9, 440.0, 392.0,
      349.2, 440.0, 523.3, 440.0, 392.0, 329.6
    ]
  },
  {
    name: "Now Playing: Memories With You ✨",
    tempo: 450,
    notes: [
      392.0, 493.9, 587.3, 523.3, 493.9, 440.0,
      392.0, 440.0, 493.9, 392.0, 329.6, 392.0
    ]
  }
];

function playNote(freq, duration) {
  if (!freq) return;
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.16, audioCtx.currentTime + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0008, audioCtx.currentTime + duration / 1000);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration / 1000 + 0.05);
}

function stopMelody() {
  clearInterval(melodyTimer);
  melodyTimer = null;
  activeTrack = -1;
  document.getElementById("cassette-player").classList.remove("playing");
  document.getElementById("now-playing-text").textContent = "Tap any track to play music box melody";
  [0, 1, 2].forEach(i => document.getElementById(`play-btn-${i}`).textContent = "▶");
}

function playMelody(index) {
  if (activeTrack === index) {
    stopMelody();
    return;
  }
  stopMelody();
  activeTrack = index;
  const track = melodies[index];
  document.getElementById("cassette-player").classList.add("playing");
  document.getElementById("now-playing-text").textContent = track.name;
  document.getElementById(`play-btn-${index}`).textContent = "❚❚";

  let step = 0;
  playNote(track.notes[step], track.tempo * 1.4);
  step++;
  melodyTimer = setInterval(() => {
    playNote(track.notes[step % track.notes.length], track.tempo * 1.4);
    step++;
  }, track.tempo);
}

/* ================= CUSTOMIZE DRAWER ================= */
function toggleDrawer(open) {
  document.getElementById("customize-drawer").classList.toggle("open", open);
  document.getElementById("drawer-backdrop").classList.toggle("open", open);
}

function handlePhotoUpload(e, idx) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    giftData.photos[idx] = reader.result;
    renderGift();
  };
  reader.readAsDataURL(file);
}

function saveCustomization() {
  giftData.greeting = document.getElementById("in-greeting").value.trim() || defaultData.greeting;
  giftData.heading = document.getElementById("in-heading").value.trim() || defaultData.heading;
  giftData.letter = document.getElementById("in-letter").value.trim() || defaultData.letter;
  giftData.signature = document.getElementById("in-sign").value.trim() || defaultData.signature;
  try {
    localStorage.setItem("birthdayMailData_v1", JSON.stringify(giftData));
  } catch (err) {
    console.warn("Storage full for large photos, changes applied for current session.");
  }
  renderGift();
  toggleDrawer(false);
  launchConfetti(40);
}

/* ================= CONFETTI ================= */
function launchConfetti(count = 60) {
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ["#f4c95d", "#ff6b6b", "#fff5e4", "#ff9ebb", "#e63946"];
  const pieces = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 140,
    w: 7 + Math.random() * 6,
    h: 4 + Math.random() * 6,
    vy: 2.5 + Math.random() * 4,
    vx: (Math.random() - 0.5) * 3,
    rot: Math.random() * 360,
    vrot: (Math.random() - 0.5) * 10,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));

  let frames = 0;
  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    frames++;
    if (frames < 140) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  tick();
}

renderGift();
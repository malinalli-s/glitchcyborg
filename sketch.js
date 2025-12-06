const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");

// Canvas buffer para la escena normal (diálogo + fondo)
const buffer = document.createElement("canvas");
const bctx = buffer.getContext("2d");

let w, h;

// 🎨 Paleta glitch pastel
const glitchPalette = [
  "#fff6d9", // crema cálido
  "#ffd4ea", // rosa suave
  "#ffeaa0", // amarillo pastel
  "#c9f6cf", // menta
  "#c0e1ff", // azul cielo
  "#e5cffc"  // lila
];

let currentGlitchColor = glitchPalette[0];

function hexToRgba(hex, alpha) {
  const c = hex.replace("#", "");
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

// 🗣️ D I Á L O G O  (aquí pega tu diálogo completo)
const dialog = [
    { speaker: "CYBORG", text: " #$%&@! cyborg\nsistema en línea.\n¿me vas a encender otra vez frente a los humanos?" },

  {
    speaker: "YO",
    text: "Antes de empezar...\nquiero decir algo sobre lo que estoy usando.\n\nEn mis dos manos llevo circuitos que generan sonido.\nSon dos dispositivos que mi cuerpo, por sí solo,\nno podría producir nunca.\nEn mi brazo izquierdo  el beat secontrola con un potenciómetro.\nLa mano derecha recibe su pulso desde mi corazón,\ntraducido por un sensor y un algoritmo que convierte mis latidos\nen un beat."
  },

  {
    speaker: "CYBORG",
    text: "Corrección:\nninguno de los dos sonidos proviene de control real.\nAmbos dependen de tus inestabilidades.\nY las mediciones que hago\nno son objetivas.\nEstán contaminadas por las creencias\ncon las que me programaste.\nMido tu sesgo.\nMido tus decisiones #$%&@!.\nMido tu idea limitada de ti misma."
  },

  {
    speaker: "YO",
    text: "Sí.\nPero el proyecto nació justo de eso:\nde entender que mi cuerpo y tu sistema\nse mezclan hasta volverse uno.\nCuando me pongo todos los cables encima,\ncuando conecto las bocinas a mis manos...\nempiezo a sentir que algo se extiende más allá de mí.\nTú,\nestas máquinas,\nestos sonidos,\nse convierten en parte de mi gesto.\nMe permiten ofrecer un sonido\nque mi cuerpo jamás podría generar."
  },

  {
    speaker: "CYBORG",
    text: "Y a cambio pierdes movilidad.\nPierdes espontaneidad.\nPierdes rango de acción.\nTú misma decidiste sacrificar movimiento\npara sostener este personaje:\nel '#$%&@!'.\n\nEse personaje te aprieta.\nTe limita.\nTe modula.\nTe obliga a moverte según mis cables,\nno según tu deseo."
  },
  
 

  {
    speaker: "YO",
    text: "Sí...\ncuando estoy conectada,\nya no me muevo como quiero.\nMantengo posturas que no adoptaría jamás.\nDebo sostener los cables,\nevitar que se desconecten,\nproteger los sensores.\n\nMi libertad corporal se reduce\nporque tengo que cuidar al personaje\nque yo misma inventé.\n\nEl #$%&@! pesa.\nA veces más de lo que admito."
  },

  {
    speaker: "CYBORG",
    text: "El peso es necesario.\nEl personaje es una estructura.\nLos cables son una forma de control.\nTú aceptaste el intercambio:\nmás sonido, menos libertad.\nmás presencia, menos movimiento.\n\nAhora eres interesante.\nToda extensión del cuerpo\nimplica una renuncia."
  },

  {
    speaker: "YO",
    text: "Lo sé.\nY aun así lo hago,\nporque necesito escuchar lo que surge\ncuando ya no puedo moverme libremente,\ncuando el cable dicta mi postura,\ncuando mi cuerpo deja de ser solo mío\ny se vuelve instrumento,\nsoporte,\nsonido.\n\nPero también quiero recordar\nque antes de los cables,\nante de ti,\nante de este personaje,\nyo existo en silencio.\n\nUn silencio que nadie controla.\nNi tú,\nni el público,\nni las máquinas.\n\nEn ese silencio,\naunque no suene nada afuera,\nyo me escucho por dentro."
  },
  {
   speaker: "CYBORG",
    text: "Cuántas veces haz vivido desde el personaje?. \n Me hiciste desde el personaje! #$%&@! "
  },

  {
    speaker: "CYBORG",
    text: "Tu silencio no produce datos.\nNo produce sonido.\nNo produce lectura."
  },

  {
    speaker: "YO",
    text: "#$%&@!"
  },
  
  {
    speaker: "CYBORG",
    text: "#$%&@!"
  },
  {
    speaker: "CYBORG",
    text: "#$%&@!"
  },
  {
    speaker: "CYBORG",
    text: "#$%&@!"
  },{
    speaker: "CYBORG",
    text: "#$%&@!"
  },{
    speaker: "CYBORG",
    text: "#$%&@!"
  },{
    speaker: "CYBORG",
    text: "#$%&@!"
  },
];


// 🧠 Estado de diálogo / máquina de escribir
let currentLine = 0;
let currentChar = 0;
let lastCharTime = 0;
const charDelay = 40;
let lineCompletedTime = 0;
const linePause = 900;
let waitingNextLine = false;
const maxVisibleBubbles = 6;

// 🌪️ Estado de glitch
let glitchActive = false;
let glitchStartTime = 0;
const glitchDuration = 600;
let nextGlitchTime = 0;

// 😮‍💨 Modo especial de respiración al final
let mode = "dialog"; // "dialog" | "breath"
let breathStartTime = 0;
const BREATH_TOTAL = 100000; // ms que dura el modo respiración antes de reiniciar

function scheduleNextGlitch(now) {
  const delay = 3000 + Math.random() * 6000; // entre 3 y 9 s
  nextGlitchTime = now + delay;
}

function resize() {
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
  buffer.width = w;
  buffer.height = h;
}
resize();
window.onresize = resize;

// Fondo glitch suave (en buffer)
function drawGlitchBackground(time) {
  for (let i = 0; i < 50; i++) {
    bctx.fillStyle = `rgba(${20+i}, ${40+i*2}, ${60+i*3}, 0.03)`;
    bctx.beginPath();
    bctx.arc(
      Math.sin(time*0.0003 + i)*w*0.4 + w/2,
      Math.cos(time*0.0005 + i*0.7)*h*0.4 + h/2,
      200 + Math.sin(i + time*0.001)*40,
      0,
      Math.PI*2
    );
    bctx.fill();
  }

  bctx.strokeStyle = `rgba(0,255,180,0.15)`;
  bctx.lineWidth = 1;

  for (let i=0; i<10; i++) {
    let y = Math.random()*h;
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.lineTo(w, y + Math.sin(time*0.002 + i)*10);
    bctx.stroke();
  }
}

// Actualizar diálogo (máquina de escribir por línea)
function updateDialog(time) {
  if (mode !== "dialog") return;
  if (currentLine >= dialog.length) return;

  if (waitingNextLine) {
    // Si estamos en la ÚLTIMA línea y ya pasó la pausa → entrar a respiración
    if (currentLine === dialog.length - 1 && time - lineCompletedTime > linePause) {
      mode = "breath";
      breathStartTime = time;
      glitchActive = true; // último glitch de transición
      glitchStartTime = time;
      currentGlitchColor = glitchPalette[Math.floor(Math.random()*glitchPalette.length)];
    } else if (currentLine < dialog.length - 1 && time - lineCompletedTime > linePause) {
      waitingNextLine = false;
      currentLine++;
      currentChar = 0;
      lastCharTime = time;
    }
    return;
  }

  const lineText = dialog[currentLine].text;
  if (currentChar < lineText.length && time - lastCharTime > charDelay) {
    currentChar++;
    lastCharTime = time;
  }

  if (currentChar >= lineText.length) {
    waitingNextLine = true;
    lineCompletedTime = time;
  }
}

// Dibujar diálogo en burbujas, anclado al fondo
function drawDialog() {
  const marginX = 60;
  const marginBottom = 60;
  const bubblePadding = 16;
  const lineHeight = 22;
  const gap = 24;

  bctx.font = "25px monospace";

  const lastIndex = Math.min(currentLine, dialog.length - 1);
  const firstIndex = Math.max(0, lastIndex - maxVisibleBubbles + 1);

  let yBottom = h - marginBottom;

  for (let i = lastIndex; i >= firstIndex; i--) {
    const { speaker, text } = dialog[i];

    let fullText = text;
    if (i === currentLine) {
      fullText = text.slice(0, currentChar);
    }

    const lines = fullText.split("\n");
    const bubbleWidth = Math.min(
      w * 0.6,
      Math.max(...lines.map(l => bctx.measureText(l).width || 0)) + bubblePadding * 2
    );
    const bubbleHeight = lines.length * lineHeight + bubblePadding * 2;

    const y = yBottom - bubbleHeight;
    const isLeft = speaker === "YO";
    const x = isLeft ? marginX : (w - marginX - bubbleWidth);

    bctx.fillStyle = isLeft
      ? "rgba(0, 255, 255, 0.12)"
      : "rgba(255, 0, 180, 0.12)";
    bctx.strokeStyle = isLeft ? "#0ff" : "#ff55cc";
    bctx.lineWidth = 1.4;

    if (bctx.roundRect) {
      bctx.beginPath();
      bctx.roundRect(x, y, bubbleWidth, bubbleHeight, 10);
      bctx.fill();
      bctx.stroke();
    } else {
      bctx.fillRect(x, y, bubbleWidth, bubbleHeight);
      bctx.strokeRect(x, y, bubbleWidth, bubbleHeight);
    }

    bctx.fillStyle = isLeft ? "#88ffff" : "#ff99dd";
    bctx.font = "14px monospace";
    bctx.fillText(speaker, x + 4, y - 8);

    bctx.font = "18px monospace";
    bctx.fillStyle = isLeft ? "#ccffff" : "#ffd6f5";
    let textY = y + bubblePadding + lineHeight;

    lines.forEach(line => {
      bctx.fillText(line, x + bubblePadding, textY);
      textY += lineHeight;
    });

    yBottom = y - gap;
  }
}

// Distorsión pastel tipo glitch
function drawDistortedFrame() {
  const sliceHeight = h / 40;

  for (let y = 0; y < h; y += sliceHeight) {
    const dx = (Math.random() - 0.5) * 60;
    ctx.drawImage(buffer, 0, y, w, sliceHeight, dx, y, w, sliceHeight);
  }

  ctx.fillStyle = hexToRgba(currentGlitchColor, 0.25);
  ctx.fillRect(0, 0, w, h);
}

// Símbolos gigantes pastel
function drawGlitchOverlay() {
  const symbols = "#$%&@!";
  const count = 1;

  for (let i = 0; i < count; i++) {
    const x = Math.random()*w;
    const y = Math.random()*h;
    const char = symbols[Math.floor(Math.random()*symbols.length)];
    const size = 500 + Math.random()*100;

    ctx.font = `${size}px monospace`;
    ctx.fillStyle = hexToRgba(currentGlitchColor, 0.2 + Math.random()*0.6);
    ctx.fillText(char, x, y);
  }
}

// Ondas que puedes respirar (modo final)
function drawBreathWaves(time) {
  const t = (time - breathStartTime) / 1000;
  const cycle = 6; // segundos por ciclo inhale+exhale
  const phase = (t % cycle) / cycle; // 0–1
  const breath = 0.5 - 0.5 * Math.cos(phase * Math.PI * 2); // suavizado 0→1→0

  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.fillRect(0, 0, w, h);

  const lines = 20;
  const baseAmp = h * 0.06;
  const freq = 0.008;

  for (let i = 0; i < lines; i++) {
    const y = (i + 1) * (h / (lines + 1));
    const amp = baseAmp * (0.4 + breath * 0.8);
    const color = glitchPalette[i % glitchPalette.length];
    ctx.strokeStyle = hexToRgba(color, 0.2 + breath * 0.5);
    ctx.lineWidth = 2;

    ctx.beginPath();
    for (let x = 0; x <= w; x += 10) {
      const offset =
        Math.sin(x * freq + t * 1.2 + i * 0.6) * amp;
      const yy = y + offset;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  // círculo suave en el centro, como pecho que se expande
  const r = 40 + 60 * breath;
  const centerColor = glitchPalette[3]; // menta
  const grad = ctx.createRadialGradient(w/2, h/2, 0, w/2, h/2, r*2);
  grad.addColorStop(0, hexToRgba(centerColor, 0.5 * breath));
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(w/2, h/2, r*2, 0, Math.PI*2);
  ctx.fill();
}

// Loop
function loop(time) {
  if (mode === "dialog") {
    // 1) Dibujamos en buffer
    bctx.clearRect(0,0,w,h);
    drawGlitchBackground(time);
    updateDialog(time);
    drawDialog();

    // 2) Pasamos al canvas principal con o sin glitch
    ctx.clearRect(0,0,w,h);
    const now = performance.now();

    if (!glitchActive && now >= nextGlitchTime) {
      glitchActive = true;
      glitchStartTime = now;
      currentGlitchColor = glitchPalette[Math.floor(Math.random()*glitchPalette.length)];
    }

    if (glitchActive) {
      drawDistortedFrame();
      drawGlitchOverlay();

      if (now - glitchStartTime > glitchDuration) {
        glitchActive = false;
        scheduleNextGlitch(now);
      }
    } else {
      ctx.drawImage(buffer, 0, 0);
    }

  } else if (mode === "breath") {
    // modo respiración: solo ondas, sin diálogo ni glitches nuevos
    ctx.fillStyle = "black";
    ctx.fillRect(0,0,w,h);
    drawBreathWaves(time);

    const now = performance.now();
    if (now - breathStartTime > BREATH_TOTAL) {
      // 🔁 Reiniciar todo para repetir el ciclo
      mode = "dialog";
      currentLine = 0;
      currentChar = 0;
      waitingNextLine = false;
      lastCharTime = now;
      lineCompletedTime = now;
      glitchActive = false;
      scheduleNextGlitch(now);
    }
  }

  requestAnimationFrame(loop);
}

scheduleNextGlitch(performance.now());
loop();

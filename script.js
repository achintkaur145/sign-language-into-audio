const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const gestureText = document.getElementById("gesture");
const output = document.getElementById("output");

let sentence = "";
let lastWord = "";
let lastSpoken = "";
let voiceEnabled = true;
let delayTimer;

// 🔊 Voice
function speak(text) {
  if (!voiceEnabled || text.trim() === "") return;

  window.speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "en-US";
  speech.rate = 1;

  window.speechSynthesis.speak(speech);
}

// 🔁 Toggle Voice
function toggleVoice() {
  voiceEnabled = !voiceEnabled;
  alert("Voice " + (voiceEnabled ? "ON" : "OFF"));
}

// 🧹 Clear sentence
function clearSentence() {
  sentence = "";
  output.innerText = "Sentence: ";
}

// ❌ Delete last word
function deleteLastWord() {
  let words = sentence.trim().split(" ");
  words.pop();
  sentence = words.join(" ") + " ";
  output.innerText = "Sentence: " + sentence;
}

// ➕ Add word safely
function addWord(word) {
  if (word === "Unknown" || word === lastWord) return;

  clearTimeout(delayTimer);

  delayTimer = setTimeout(() => {
    sentence += word + " ";
    lastWord = word;

    output.innerText = "Sentence: " + sentence;

    // speak only new word
    speak(word);
  }, 800); // stability delay
}

// 🧠 Gesture Logic

function detectGesture(landmarks) {
  let text = "Unknown";

  const thumb = landmarks[4];
  const index = landmarks[8];
  const middle = landmarks[12];
  const ring = landmarks[16];
  const pinky = landmarks[20];

  // 👌 OKAY (thumb + index touching)
let distance = Math.sqrt(
  Math.pow(thumb.x - index.x, 2) +
  Math.pow(thumb.y - index.y, 2)
);

if (distance < 0.05) {
  text = "Okay 👌";
}

// 🙏 THANK YOU (hand near face approximation)
else if (Math.abs(index.y - landmarks[0].y) < 0.15) {
  text = "Thank You 🙏";
} 

  // 👍 YES (thumb up)
  else if(
    thumb.y < index.y &&
    thumb.y < middle.y
  ) {
    text = "Yes";
  }

  // ✋ HELLO (all fingers up)
  else if (
    index.y < landmarks[6].y &&
    middle.y < landmarks[10].y &&
    ring.y < landmarks[14].y &&
    pinky.y < landmarks[18].y
  ) {
    text = "Hello";
  }

  // ✊ NO (all fingers down)
  else if (
    index.y > landmarks[6].y &&
    middle.y > landmarks[10].y &&
    ring.y > landmarks[14].y &&
    pinky.y > landmarks[18].y
  ) {
    text = "No";
  }

  

  gestureText.innerText = "Gesture: " + text;
  addWord(text);
}



// 🤖 MediaPipe Setup
const hands = new Hands({
  locateFile: (file) => {
    return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
  }
});

hands.setOptions({
  maxNumHands: 1,
  modelComplexity:1,
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5
});

hands.onResults(results => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
console.log("Running...");
  if (results.multiHandLandmarks &&
    results.multiHandLandmarks.length > 0) {
    console.log("Hand detected ")
    detectGesture(results.multiHandLandmarks[0]);
  } else {
    console.log("No hand")
  }
});

// 📷 Camera
const camera = new Camera(video, {
  onFrame: async () => {
    await hands.send({ image: video });
  },
  width: 640,
  height: 480
});

camera.start();
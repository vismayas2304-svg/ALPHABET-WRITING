
const canvas = document.getElementById("writing-canvas");
const ctx = canvas.getContext("2d");

const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

let currentIndex = 0;
let completed = 0;
let drawing = false;
let muted = false;

function drawGuide() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();

    ctx.font = "bold 220px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#a9c9e8";
    ctx.setLineDash([8, 9]);

    ctx.strokeText(
        letters[currentIndex],
        canvas.width / 2,
        canvas.height / 2 + 5
    );

    ctx.restore();
}

function getPosition(event) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: (event.clientX - rect.left) * canvas.width / rect.width,
        y: (event.clientY - rect.top) * canvas.height / rect.height
    };
}

canvas.addEventListener("pointerdown", function(event) {
    event.preventDefault();

    drawing = true;
    canvas.setPointerCapture(event.pointerId);

    const position = getPosition(event);

    ctx.beginPath();
    ctx.moveTo(position.x, position.y);
});

canvas.addEventListener("pointermove", function(event) {
    if (!drawing) return;

    event.preventDefault();

    const position = getPosition(event);

    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#ff8c42";

    ctx.lineTo(position.x, position.y);
    ctx.stroke();
});

canvas.addEventListener("pointerup", function() {
    drawing = false;
});

canvas.addEventListener("pointercancel", function() {
    drawing = false;
});

function speak(message) {
    if (muted || !("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(message);
    speech.lang = "en-IN";
    speech.rate = 0.85;

    window.speechSynthesis.speak(speech);
}

function speakLetter() {
    const letter = letters[currentIndex];

    speak(`This is letter ${letter}. Trace letter ${letter}.`);
}

function toggleMute() {
    muted = !muted;

    const button = document.getElementById("mute-button");

    if (muted) {
        window.speechSynthesis.cancel();
        button.textContent = "🔊 Unmute";
    } else {
        button.textContent = "🔇 Mute";
        speakLetter();
    }
}

function clearCanvas() {
    drawGuide();

    document.getElementById("feedback").textContent =
        "Try tracing again! 😊";
}

function loadLetter() {
    const letter = letters[currentIndex];

    document.getElementById("letter-count").textContent =
        `Letter ${currentIndex + 1} of 26`;

    document.getElementById("score").textContent =
        `Completed: ${completed}`;

    document.getElementById("instruction").textContent =
        `Trace the letter ${letter}!`;

    document.getElementById("progress").style.width =
        `${(completed / 26) * 100}%`;

    document.getElementById("feedback").textContent =
        "Use your finger or mouse to trace!";

    drawGuide();
    speakLetter();
}

function nextLetter() {
    completed++;

    if (currentIndex === 25) {
        showFinalScreen();
        return;
    }

    currentIndex++;
    loadLetter();
}

function showFinalScreen() {
    window.speechSynthesis.cancel();

    document.querySelector(".top-info").classList.add("hidden");
    document.querySelector(".progress-container").classList.add("hidden");
    document.querySelector(".controls").classList.add("hidden");
    document.querySelector(".writing-area").classList.add("hidden");
    document.querySelector(".action-buttons").classList.add("hidden");

    document.getElementById("instruction").classList.add("hidden");
    document.getElementById("feedback").classList.add("hidden");

    document.getElementById("final-screen").classList.remove("hidden");

    speak("Amazing work! You completed all twenty six letters. Well done!");
}

function restartGame() {
    currentIndex = 0;
    completed = 0;

    document.querySelector(".top-info").classList.remove("hidden");
    document.querySelector(".progress-container").classList.remove("hidden");
    document.querySelector(".controls").classList.remove("hidden");
    document.querySelector(".writing-area").classList.remove("hidden");
    document.querySelector(".action-buttons").classList.remove("hidden");

    document.getElementById("instruction").classList.remove("hidden");
    document.getElementById("feedback").classList.remove("hidden");

    document.getElementById("final-screen").classList.add("hidden");

    loadLetter();
}

loadLetter();

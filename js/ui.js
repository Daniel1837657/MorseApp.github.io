// ==========================================================
// Morse Pro
// User Interface Controller
// ==========================================================

import {
    textToMorse,
    morseToText,
    normalizeText
} from "./morse.js";

import {
    validateText,
    validateMorse
} from "./decoder.js";

import {
    MorseAudio
} from "./audio.js";

import {
    copyToClipboard,
    downloadWavFromBuffer
} from "./export.js";

import {
    loadHistory,
    saveHistory,
    addHistoryEntry,
    clearHistory
} from "./record.js";

// ==========================================================
// DOM REFERENCES
// ==========================================================

const UI = {
    input: document.getElementById("inputText"),
    morseOutput: document.getElementById("outputArea"),
    textOutput: document.getElementById("textOutput"),
    error: document.getElementById("errorMsg"),
    direction: document.getElementById("direction"),
    wpmSlider: document.getElementById("wpmSlider"),
    wpmValue: document.getElementById("wpmValue"),
    frequencySlider: document.getElementById("freqSlider"),
    frequencyValue: document.getElementById("freqValue"),
    volumeSlider: document.getElementById("volumeSlider"),
    volumeValue: document.getElementById("volumeValue"),
    led: document.getElementById("led"),
    ledLabel: document.getElementById("ledLabel"),
    progressFill: document.getElementById("progressFill"),
    progressText: document.getElementById("progressText"),
    timeRemaining: document.getElementById("timeRemaining"),
    playingIndicator: document.getElementById("playingIndicator"),
    historyList: document.getElementById("historyList"),
    themeButton: document.getElementById("themeToggle"),
    translateButton: document.getElementById("translateBtn"),
    playButton: document.getElementById("playBtn"),
    copyButton: document.getElementById("copyBtn"),
    downloadButton: document.getElementById("downloadBtn"),
    clearButton: document.getElementById("clearBtn"),
    clearHistoryButton: document.getElementById("clearHistoryBtn")
};

// ==========================================================
// APPLICATION STATE
// ==========================================================

const state = {
    currentText: "",
    currentMorse: "",
    history: [],
    playing: false
};

// ==========================================================
// AUDIO ENGINE
// ==========================================================

const audio = new MorseAudio();

// ==========================================================
// INITIALIZATION
// ==========================================================

function init(){
    loadTheme();
    loadApplicationHistory();
    bindSliders();
    bindButtons();
    bindKeyboardShortcuts();
    renderHistory();
}

// ==========================================================
// SLIDERS
// ==========================================================

function bindSlider(slider,label,suffix=""){
    label.textContent = slider.value + suffix;
    slider.addEventListener("input",()=>{
        label.textContent = slider.value + suffix;
    });
}

function bindSliders(){
    bindSlider(UI.wpmSlider,UI.wpmValue);
    bindSlider(UI.frequencySlider,UI.frequencyValue);
    bindSlider(UI.volumeSlider,UI.volumeValue,"%");
}

// ==========================================================
// BUTTON EVENTS
// ==========================================================

function bindButtons() {
    UI.translateButton.addEventListener("click", translate);
    UI.playButton.addEventListener("click", playAudio);
    UI.copyButton.addEventListener("click", copyMorse);
    UI.downloadButton.addEventListener("click", downloadAudio);
    UI.clearButton.addEventListener("click", clearInterface);
    UI.clearHistoryButton.addEventListener("click", clearHistoryHandler);
    UI.themeButton.addEventListener("click", toggleTheme);
}

// ==========================================================
// KEYBOARD SHORTCUTS
// ==========================================================

function bindKeyboardShortcuts() {
    document.addEventListener("keydown", event => {
        if (event.key === "Enter" && event.target === UI.input) {
            event.preventDefault();
            translate();
            playAudio();
        }
        if ((event.ctrlKey || event.metaKey) && event.key === "c") {
            if (!state.currentMorse) return;
            event.preventDefault();
            copyMorse();
        }
        if ((event.ctrlKey || event.metaKey) && event.key === "s") {
            if (!state.currentMorse) return;
            event.preventDefault();
            downloadAudio();
        }
    });
}

// ==========================================================
// TRANSLATION
// ==========================================================

function translate() {
    clearError();
    const input = UI.input.value.trim();
    if (!input) {
        clearOutput();
        return;
    }
    let morse = "";
    let text = "";
    if (UI.direction.value === "textToMorse") {
        const validation = validateText(input);
        if (!validation.valid) {
            showError(
                "Unsupported characters: " +
                validation.invalidChars.join(" ")
            );
            return;
        }
        text = normalizeText(input);
        morse = textToMorse(text);
    }
    else {
        const validation = validateMorse(input);
        if (!validation.valid) {
            showError(
                "Invalid Morse symbols: " +
                validation.invalidChars.join(" ")
            );
            return;
        }
        morse = input;
        text = morseToText(input);
    }
    state.currentText = text;
    state.currentMorse = morse;
    renderOutput(morse, text);
    saveTranslation(text, morse);
}

// ==========================================================
// OUTPUT
// ==========================================================

function renderOutput(morse, text) {
    const symbols = morse.split(" ").filter(Boolean);
    UI.morseOutput.innerHTML = symbols
        .map((symbol, index) => {
            return `
                <span
                    class="char"
                    data-index="${index}">
                    ${symbol}
                </span>
            `;
        })
        .join(" ");
    UI.textOutput.textContent = text || "—";
}

// ==========================================================
// ERRORS
// ==========================================================

function showError(message) {
    UI.error.textContent = message;
    UI.error.style.display = "block";
}

function clearError() {
    UI.error.textContent = "";
    UI.error.style.display = "none";
}

// ==========================================================
// CLEAR OUTPUT
// ==========================================================

function clearOutput() {
    state.currentText = "";
    state.currentMorse = "";
    UI.morseOutput.innerHTML = "";
    UI.textOutput.textContent = "";
}

// ==========================================================
// AUDIO PLAYER
// ==========================================================

async function playAudio() {
    if (state.playing) {
        audio.stop();
        state.playing = false;
        resetPlayer();
        return;
    }
    if (!state.currentMorse) {
        translate();
        if (!state.currentMorse) return;
    }
    state.playing = true;
    UI.playButton.textContent = "⏹ Stop";
    UI.playingIndicator.style.display = "flex";
    setProgress(0);
    const wpm = Number(UI.wpmSlider.value);
    const frequency = Number(UI.frequencySlider.value);
    const volume = Number(UI.volumeSlider.value) / 100;
    audio.play(
        state.currentMorse,
        wpm,
        frequency,
        volume,
        updateProgress,
        finishPlayback,
        updateLED,
        highlightCharacter
    );
}

// ==========================================================
// PROGRESS
// ==========================================================

function updateProgress(progress) {
    const percent = Math.round(progress * 100);
    setProgress(percent);
    const total = audio.totalDuration;
    const remaining = Math.max(
        0,
        total - (progress * total)
    );
    UI.timeRemaining.textContent =
        "⏱ " + formatTime(remaining);
}

function setProgress(percent) {
    UI.progressFill.style.width = percent + "%";
    UI.progressText.textContent = percent + "%";
}

// ==========================================================
// PLAYER FINISHED
// ==========================================================

function finishPlayback() {
    state.playing = false;
    resetPlayer();
    setProgress(100);
}

function resetPlayer() {
    UI.playButton.textContent = "▶ Play";
    UI.playingIndicator.style.display = "none";
    updateLED(false);
    UI.timeRemaining.textContent = "⏱ 00:00";
    document
        .querySelectorAll(".char")
        .forEach(char =>
            char.classList.remove("active")
        );
}

// ==========================================================
// LED
// ==========================================================

function updateLED(enabled) {
    UI.led.className = enabled
        ? "led on"
        : "led";
    UI.ledLabel.textContent = enabled
        ? "ON"
        : "OFF";
}

// ==========================================================
// CHARACTER HIGHLIGHT
// ==========================================================

function highlightCharacter(index) {
    const letters =
        document.querySelectorAll(".char");
    letters.forEach(letter =>
        letter.classList.remove("active")
    );
    if (letters[index]) {
        letters[index]
            .classList.add("active");
    }
}

// ==========================================================
// COPY
// ==========================================================

async function copyMorse() {
    if (!state.currentMorse) return;
    await copyToClipboard(
        state.currentMorse
    );
    UI.copyButton.textContent =
        "✅ Copied";
    setTimeout(() => {
        UI.copyButton.textContent =
            "📋 Copy";
    },1500);
}

// ==========================================================
// DOWNLOAD
// ==========================================================

async function downloadAudio() {
    if (!state.currentMorse) {
        translate();
        if (!state.currentMorse) return;
    }
    UI.downloadButton.disabled = true;
    UI.downloadButton.textContent =
        "Generating...";
    const buffer =
        await audio.generateAudio(
            state.currentMorse,
            Number(UI.wpmSlider.value),
            Number(UI.frequencySlider.value),
            Number(UI.volumeSlider.value)/100
        );
    if(buffer){
        downloadWavFromBuffer(buffer);
    }
    UI.downloadButton.disabled = false;
    UI.downloadButton.textContent =
        "Download WAV";
}

// ==========================================================
// CLEAR
// ==========================================================

function clearInterface() {
    UI.input.value = "";
    clearOutput();
    clearError();
    resetPlayer();
    setProgress(0);
}

// ==========================================================
// HISTORY
// ==========================================================

function saveTranslation(text,morse){
    state.history =
        addHistoryEntry(
            state.history,
            text,
            morse
        );
    saveHistory(state.history);
    renderHistory();
}

function loadApplicationHistory(){
    state.history = loadHistory();
}

function clearHistoryHandler(){
    if(!state.history.length) return;
    if(confirm("Delete all history?")){
        state.history = clearHistory();
        renderHistory();
    }
}

function renderHistory() {
    UI.historyList.innerHTML = "";
    if (!state.history.length) {
        const empty = document.createElement("div");
        empty.className = "history-empty";
        empty.textContent = "No history yet.";
        UI.historyList.appendChild(empty);
        return;
    }
    state.history.forEach(entry => {
        const item = document.createElement("div");
        item.className = "history-item";
        const content = document.createElement("div");
        const orig = document.createElement("div");
        orig.className = "orig";
        orig.textContent = entry.text;
        const morse = document.createElement("div");
        morse.className = "morse";
        morse.textContent = entry.morse;
        content.appendChild(orig);
        content.appendChild(morse);
        const badge = document.createElement("span");
        badge.className = "badge";
        badge.textContent = formatHistoryTime(entry.createdAt);
        item.appendChild(content);
        item.appendChild(badge);
        item.addEventListener("click", () => loadHistoryEntry(entry));
        UI.historyList.appendChild(item);
    });
}

function loadHistoryEntry(entry) {
    UI.input.value = entry.text;
    UI.direction.value = "textToMorse";
    state.currentText = entry.text;
    state.currentMorse = entry.morse;
    renderOutput(entry.morse, entry.text);
    clearError();
}

function formatHistoryTime(timestamp) {
    return new Date(timestamp).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}

// ==========================================================
// THEME
// ==========================================================

function toggleTheme(){
    document.body.classList.toggle("dark");
    const dark =
        document.body.classList.contains("dark");
    UI.themeButton.textContent =
        dark ? "☀️" : "🌙";
    localStorage.setItem(
        "theme",
        dark ? "dark" : "light"
    );
}

function loadTheme(){
    if(localStorage.getItem("theme")==="dark"){
        document.body.classList.add("dark");
        UI.themeButton.textContent="☀️";
    }
}

// ==========================================================
// HELPERS
// ==========================================================

function formatTime(seconds){
    const minutes =
        Math.floor(seconds/60);
    const secs =
        Math.floor(seconds%60);
    return `${String(minutes).padStart(2,"0")}:${String(secs).padStart(2,"0")}`;
}

// ==========================================================
// START APPLICATION
// ==========================================================

document.addEventListener(
    "DOMContentLoaded",
    init
);
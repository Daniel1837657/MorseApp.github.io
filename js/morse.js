// ==========================================================
// Morse Pro
// Morse Translation Engine
// ==========================================================


// ==========================================================
// MORSE DICTIONARY
// ==========================================================

export const MORSE_MAP = {
    "A": ".-", "B": "-...", "C": "-.-.", "D": "-..", "E": ".", "F": "..-.",
    "G": "--.", "H": "....", "I": "..", "J": ".---", "K": "-.-", "L": ".-..",
    "M": "--", "N": "-.", "Ñ": "--.--", "O": "---", "P": ".--.", "Q": "--.-",
    "R": ".-.", "S": "...", "T": "-", "U": "..-", "V": "...-", "W": ".--",
    "X": "-..-", "Y": "-.--", "Z": "--..",

    "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-",
    "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",

    ".": ".-.-.-",
    ",": "--..--",
    "?": "..--..",
    "!": "-.-.--",
    ":": "---...",
    ";": "-.-.-.",
    "=": "-...-",
    "+": ".-.-.",
    "-": "-....-",
    "_": "..--.-",
    "\"": ".-..-.",
    "'": ".----.",
    "(": "-.--.",
    ")": "-.--.-",
    "/": "-..-.",
    "@": ".--.-.",
    "&": ".-...",
    "$": "...-..-",

    " ": "/"
};

// ==========================================================
// REVERSE DICTIONARY
// ==========================================================

export const REVERSE_MAP = {};

for (const key in MORSE_MAP) {
    REVERSE_MAP[MORSE_MAP[key]] = key;
}

// ==========================================================
// SUPPORTED CHARACTERS
// ==========================================================

export const SUPPORTED_CHARS = Object.keys(MORSE_MAP);

// ==========================================================
// NORMALIZE TEXT
// ==========================================================

export function normalizeText(text) {
    return text
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toUpperCase()
        .trim();
}

// ==========================================================
// TEXT -> MORSE
// ==========================================================

export function textToMorse(text) {
    const normalized = normalizeText(text);
    let result = [];
    for (const character of normalized) {
        if (MORSE_MAP[character]) {
            result.push(MORSE_MAP[character]);
        }
    }
    return result.join(" ");
}

// ==========================================================
// MORSE -> TEXT
// ==========================================================

export function morseToText(morse) {
    morse = morse.trim();
    if (!morse.length) return "";
    const words = morse.split(" / ");
    let decodedWords = [];
    for (const word of words) {
        const letters = word.split(" ");
        let decoded = "";
        for (const symbol of letters) {
            decoded += REVERSE_MAP[symbol] ?? "�";
        }
        decodedWords.push(decoded);
    }
    return decodedWords.join(" ");
}

// ==========================================================
// DETECT INPUT TYPE
// ==========================================================

export function isMorse(text) {
    return /^[.\-/\s]+$/.test(text.trim());
}

// ==========================================================
// CHARACTER SUPPORT
// ==========================================================

export function isSupportedCharacter(character) {
    return character in MORSE_MAP;
}

// ==========================================================
// CHARACTER COUNT
// ==========================================================

export function countSymbols(morse) {
    return morse
        .replace(/\s/g, "")
        .length;
}

// ==========================================================
// WORD COUNT
// ==========================================================

export function countWords(text) {
    return text
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .length;
}

// ==========================================================
// LETTER COUNT
// ==========================================================

export function countLetters(text) {
    return normalizeText(text)
        .replace(/\s/g, "")
        .length;
}
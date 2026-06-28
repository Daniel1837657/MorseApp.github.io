// ==========================================================
// Morse Pro
// Input Validation
// ==========================================================

import { MORSE_MAP, SUPPORTED_CHARS, normalizeText } from "./morse.js";

// ==========================================================
// VALIDATE TEXT
// ==========================================================

export function validateText(text) {
    const normalized = normalizeText(text);
    const invalidChars = [];
    for (const character of normalized) {
        if (!SUPPORTED_CHARS.includes(character)) {
            if (!invalidChars.includes(character)) {
                invalidChars.push(character);
            }
        }
    }
    return {
        valid: invalidChars.length === 0,
        invalidChars
    };
}

// ==========================================================
// VALIDATE MORSE
// ==========================================================

export function validateMorse(morse) {
    morse = morse.trim();
    const invalidChars = [];
    // Solo pueden existir estos caracteres
    for (const character of morse) {
        if (!".-/ ".includes(character)) {
            if (!invalidChars.includes(character)) {
                invalidChars.push(character);
            }
        }
    }
    if (invalidChars.length > 0) {
        return {
            valid: false,
            invalidChars
        };
    }
    // Validar códigos Morse
    const validCodes = new Set(Object.values(MORSE_MAP));
    const words = morse.split(" / ");
    const invalidCodes = [];
    for (const word of words) {
        const symbols = word.split(" ").filter(Boolean);
        for (const symbol of symbols) {
            if (!validCodes.has(symbol)) {
                if (!invalidCodes.includes(symbol)) {
                    invalidCodes.push(symbol);
                }
            }
        }
    }
    return {
        valid: invalidCodes.length === 0,
        invalidChars: invalidCodes
    };
}

// ==========================================================
// EMPTY CHECK
// ==========================================================

export function isEmpty(text) {
    return text.trim().length === 0;
}

// ==========================================================
// MORSE FORMAT CHECK
// ==========================================================

export function isValidMorseSyntax(morse) {
    return /^[.\-/\s]+$/.test(morse.trim());
}

// ==========================================================
// TEXT FORMAT CHECK
// ==========================================================

export function isValidText(text) {
    return validateText(text).valid;
}

// ==========================================================
// GET INVALID CHARACTERS
// ==========================================================

export function getInvalidCharacters(text) {
    return validateText(text).invalidChars;
}

// ==========================================================
// GET INVALID MORSE CODES
// ==========================================================

export function getInvalidMorseCodes(morse) {
    return validateMorse(morse).invalidChars;
}
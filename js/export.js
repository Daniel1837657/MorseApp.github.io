// ==========================================================
// Morse Pro
// Export Utilities
// ==========================================================


// ==========================================================
// COPY TO CLIPBOARD
// ==========================================================

export async function copyToClipboard(text) {

    if (!text) return false;

    try {

        await navigator.clipboard.writeText(text);

        return true;

    }

    catch {

        return fallbackCopy(text);

    }

}


// ==========================================================
// FALLBACK COPY
// ==========================================================

function fallbackCopy(text) {

    try {

        const textarea = document.createElement("textarea");

        textarea.value = text;

        textarea.style.position = "fixed";

        textarea.style.opacity = "0";

        document.body.appendChild(textarea);

        textarea.select();

        const success = document.execCommand("copy");

        document.body.removeChild(textarea);

        return success;

    }

    catch {

        return false;

    }

}


// ==========================================================
// DOWNLOAD WAV
// ==========================================================

export function downloadWavFromBuffer(audioBuffer, filename = "morse.wav") {

    if (!audioBuffer) return;

    const wav = audioBufferToWav(audioBuffer);

    const blob = new Blob([wav], {

        type: "audio/wav"

    });

    downloadBlob(blob, filename);

}


// ==========================================================
// DOWNLOAD TEXT
// ==========================================================

export function downloadText(text, filename = "morse.txt") {

    const blob = new Blob(

        [text],

        {

            type: "text/plain;charset=utf-8"

        }

    );

    downloadBlob(blob, filename);

}


// ==========================================================
// DOWNLOAD JSON
// ==========================================================

export function downloadJSON(data, filename = "history.json") {

    const blob = new Blob(

        [

            JSON.stringify(data, null, 2)

        ],

        {

            type: "application/json"

        }

    );

    downloadBlob(blob, filename);

}


// ==========================================================
// DOWNLOAD GENERIC BLOB
// ==========================================================

function downloadBlob(blob, filename) {

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;

    a.download = filename;

    document.body.appendChild(a);

    a.click();

    a.remove();

    URL.revokeObjectURL(url);

}


// ==========================================================
// AUDIOBUFFER -> WAV
// ==========================================================

function audioBufferToWav(buffer) {

    const channels = buffer.numberOfChannels;

    const sampleRate = buffer.sampleRate;

    const samples = buffer.length;

    const bytesPerSample = 2;

    const blockAlign = channels * bytesPerSample;

    const dataSize = samples * blockAlign;

    const arrayBuffer = new ArrayBuffer(44 + dataSize);

    const view = new DataView(arrayBuffer);

    writeString(view, 0, "RIFF");

    view.setUint32(4, 36 + dataSize, true);

    writeString(view, 8, "WAVE");

    writeString(view, 12, "fmt ");

    view.setUint32(16, 16, true);

    view.setUint16(20, 1, true);

    view.setUint16(22, channels, true);

    view.setUint32(24, sampleRate, true);

    view.setUint32(

        28,

        sampleRate * blockAlign,

        true

    );

    view.setUint16(32, blockAlign, true);

    view.setUint16(34, 16, true);

    writeString(view, 36, "data");

    view.setUint32(40, dataSize, true);

    let offset = 44;

    const channelData = [];

    for (let i = 0; i < channels; i++) {

        channelData.push(

            buffer.getChannelData(i)

        );

    }

    for (let i = 0; i < samples; i++) {

        for (let c = 0; c < channels; c++) {

            let sample = channelData[c][i];

            sample = Math.max(-1, Math.min(1, sample));

            sample = sample < 0

                ? sample * 0x8000

                : sample * 0x7FFF;

            view.setInt16(

                offset,

                sample,

                true

            );

            offset += 2;

        }

    }

    return arrayBuffer;

}


// ==========================================================
// WRITE STRING
// ==========================================================

function writeString(view, offset, string) {

    for (let i = 0; i < string.length; i++) {

        view.setUint8(

            offset + i,

            string.charCodeAt(i)

        );

    }

}
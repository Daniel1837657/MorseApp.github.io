// ==========================================================
// Morse Pro
// Audio Engine
// Part 1 - Core
// ==========================================================

export class MorseAudio {

    constructor() {

        this.audioContext = null;

        this.masterGain = null;

        this.oscillator = null;

        this.isPlaying = false;

        this.shouldStop = false;

        this.totalDuration = 0;

        this.currentTimeouts = [];

    }


    // ======================================================
    // CREATE AUDIO CONTEXT
    // ======================================================

    async initialize() {

        if (this.audioContext) return;

        this.audioContext = new (

            window.AudioContext ||

            window.webkitAudioContext

        )();

    }


    // ======================================================
    // RESUME CONTEXT
    // ======================================================

    async resume() {

        await this.initialize();

        if (this.audioContext.state === "suspended") {

            await this.audioContext.resume();

        }

    }


    // ======================================================
    // STOP PLAYBACK
    // ======================================================

    stop() {

        this.shouldStop = true;

        this.isPlaying = false;

        if (this.oscillator) {

            try {

                this.oscillator.stop();

            }

            catch {}

            this.oscillator.disconnect();

            this.oscillator = null;

        }

        this.currentTimeouts.forEach(clearTimeout);

        this.currentTimeouts = [];

    }


    // ======================================================
    // UNIT TIME (DOT)
    // ======================================================

    getDotDuration(wpm) {

        return 1.2 / wpm;

    }


    // ======================================================
    // DASH TIME
    // ======================================================

    getDashDuration(wpm) {

        return this.getDotDuration(wpm) * 3;

    }


    // ======================================================
    // SYMBOL GAP
    // ======================================================

    getSymbolGap(wpm) {

        return this.getDotDuration(wpm);

    }


    // ======================================================
    // LETTER GAP
    // ======================================================

    getLetterGap(wpm) {

        return this.getDotDuration(wpm) * 3;

    }


    // ======================================================
    // WORD GAP
    // ======================================================

    getWordGap(wpm) {

        return this.getDotDuration(wpm) * 7;

    }


    // ======================================================
    // CALCULATE TOTAL DURATION
    // ======================================================

    calculateDuration(morse, wpm) {

        const dot = this.getDotDuration(wpm);

        let total = 0;

        for (const c of morse) {

            switch (c) {

                case ".":

                    total += dot;

                    break;

                case "-":

                    total += dot * 3;

                    break;

                case " ":

                    total += dot * 3;

                    break;

                case "/":

                    total += dot * 7;

                    break;

            }

            total += dot;

        }

        this.totalDuration = total;

        return total;

    }


    // ======================================================
    // CREATE OSCILLATOR
    // ======================================================

    createTone(frequency, volume) {

        const osc = this.audioContext.createOscillator();

        const gain = this.audioContext.createGain();

        osc.type = "sine";

        osc.frequency.value = frequency;

        gain.gain.value = volume;

        osc.connect(gain);

        gain.connect(this.audioContext.destination);

        this.oscillator = osc;

        this.masterGain = gain;

    }


    // ======================================================
    // WAIT
    // ======================================================

    wait(seconds) {

        return new Promise(resolve => {

            const id = setTimeout(

                resolve,

                seconds * 1000

            );

            this.currentTimeouts.push(id);

        });

    }


    // ======================================================
    // PLAY MORSE
    // ======================================================

    async play(

    morse,

    wpm,

    frequency,

    volume,

    onProgress = () => {},

    onFinish = () => {},

    onLED = () => {},

    onCharHighlight = () => {}

) {

    await this.resume();

    this.stop();

    this.shouldStop = false;

    this.isPlaying = true;

    this.calculateDuration(morse, wpm);

    const dot = this.getDotDuration(wpm);

    const dash = this.getDashDuration(wpm);

    const symbolGap = this.getSymbolGap(wpm);

    const letterGap = this.getLetterGap(wpm);

    const wordGap = this.getWordGap(wpm);

    let elapsed = 0;

    let characterIndex = 0;

    const letters = morse.split(" ");

    for (let i = 0; i < letters.length; i++) {

        if (this.shouldStop) break;

        const letter = letters[i];

        if (!letter) continue;

        if (letter === "/") {

            onLED(false);

            await this.wait(wordGap);

            elapsed += wordGap;

            onProgress(elapsed / this.totalDuration);

            continue;

        }

        onCharHighlight(characterIndex);

        characterIndex++;

        for (let j = 0; j < letter.length; j++) {

            if (this.shouldStop) break;

            const symbol = letter[j];

            const duration =

                symbol === "."

                    ? dot

                    : dash;

            this.createTone(

                frequency,

                volume

            );

            this.oscillator.start();

            onLED(true);

            await this.wait(duration);

            try {

                this.oscillator.stop();

            }

            catch {}

            this.oscillator.disconnect();

            this.oscillator = null;

            onLED(false);

            elapsed += duration;

            onProgress(

                Math.min(

                    elapsed / this.totalDuration,

                    1

                )

            );

            if (

                j < letter.length - 1

            ) {

                await this.wait(symbolGap);

                elapsed += symbolGap;

                onProgress(

                    Math.min(

                        elapsed / this.totalDuration,

                        1

                    )

                );

            }

        }

        if (

            i < letters.length - 1 &&

            letters[i + 1] !== "/"

        ) {

            await this.wait(letterGap);

            elapsed += letterGap;

            onProgress(

                Math.min(

                    elapsed / this.totalDuration,

                    1

                )

            );

        }

    }

    this.isPlaying = false;

    this.shouldStop = false;

    onLED(false);

    onCharHighlight(-1);

    onProgress(1);

    onFinish();

    }


    // ======================================================
    // GENERATE AUDIO BUFFER
    // ======================================================

    async generateAudio(

    morse,

    wpm,

    frequency,

    volume

) {

    await this.resume();

    const sampleRate = 44100;

    const dot = this.getDotDuration(wpm);
    const dash = this.getDashDuration(wpm);
    const symbolGap = this.getSymbolGap(wpm);
    const letterGap = this.getLetterGap(wpm);
    const wordGap = this.getWordGap(wpm);

    const duration = this.calculateDuration(morse, wpm);

    const length = Math.ceil(duration * sampleRate);

    const buffer = this.audioContext.createBuffer(

        1,

        length,

        sampleRate

    );

    const channel = buffer.getChannelData(0);

    let cursor = 0;

    const writeTone = (seconds) => {

        const samples = Math.floor(seconds * sampleRate);

        for (let i = 0; i < samples && cursor < channel.length; i++) {

            channel[cursor++] =

                Math.sin(

                    2 *

                    Math.PI *

                    frequency *

                    (i / sampleRate)

                ) * volume;

        }

    };

    const writeSilence = (seconds) => {

        const samples = Math.floor(seconds * sampleRate);

        cursor += samples;

    };

    const letters = morse.split(" ");

    for (let i = 0; i < letters.length; i++) {

        const letter = letters[i];

        if (!letter) continue;

        if (letter === "/") {

            writeSilence(wordGap);

            continue;

        }

        for (let j = 0; j < letter.length; j++) {

            const symbol = letter[j];

            if (symbol === ".") {

                writeTone(dot);

            }

            else if (symbol === "-") {

                writeTone(dash);

            }

            if (j < letter.length - 1) {

                writeSilence(symbolGap);

            }

        }

        if (

            i < letters.length - 1 &&

            letters[i + 1] !== "/"

        ) {

            writeSilence(letterGap);

        }

    }

    return buffer;

    }


    // ======================================================
    // PLAY GENERATED BUFFER
    // ======================================================

    playBuffer(buffer) {

    if (!buffer) return;

    const source = this.audioContext.createBufferSource();

    source.buffer = buffer;

    source.connect(this.audioContext.destination);

    source.start();

    }


    // ======================================================
    // GET AUDIO CONTEXT
    // ======================================================

    getContext() {

        return this.audioContext;

    }


    // ======================================================
    // IS PLAYING
    // ======================================================

    playing() {

        return this.isPlaying;

    }

}
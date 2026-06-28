# Morse Pro

![Morse Pro](assets/screenshot.png)

A modern web-based Morse code translator featuring real-time translation, audio playback, waveform export, customizable transmission parameters, and translation history.

## Overview

**Morse Pro** is a client-side web application designed for translating between plain text and International Morse Code. It combines an intuitive interface with configurable audio generation, allowing users not only to translate messages but also to hear, export, and manage them efficiently.

The entire application runs directly in the browser using modern JavaScript modules, requiring no backend services or external APIs.

---

## Features

* Text → Morse translation
* Morse → Text translation
* Real-time validation of supported characters
* Adjustable transmission speed (Words Per Minute)
* Adjustable tone frequency
* Volume control
* Morse audio playback
* WAV audio export
* Copy Morse code to clipboard
* Translation history stored locally
* Dark/Light theme
* Responsive interface
* Keyboard shortcuts for faster workflow

---

## Technologies

* HTML5
* CSS3
* JavaScript (ES Modules)
* Web Audio API
* Local Storage API

---

## Project Structure

```
MorseApp.github.io/
│
├── index.html
├── css/
│   ├── base/
│   ├── components/
│   ├── themes/
│   ├── utilities/
│   └── styles.css
│
└── js/
    ├── audio.js
    ├── decoder.js
    ├── export.js
    ├── morse.js
    ├── record.js
    └── ui.js
```

---

## How It Works

1. Enter plain text or Morse code.
2. Select the desired translation direction.
3. Translate the message.
4. Play the generated Morse audio.
5. Adjust speed, frequency and volume if needed.
6. Copy or export the generated signal as a WAV file.
7. Previous translations are automatically stored locally for quick access.

---

## Keyboard Shortcuts

| Shortcut | Action             |
| -------- | ------------------ |
| Enter    | Translate and play |
| Ctrl + C | Copy Morse code    |
| Ctrl + S | Export WAV audio   |

---

## Browser Compatibility

Morse Pro uses modern browser APIs, including the Web Audio API and ES Modules. For the best experience, use an up-to-date version of:

* Google Chrome
* Microsoft Edge
* Mozilla Firefox
* Safari

---

## License

This project is released under the MIT License.

---

## Author

**Daniel Felipe Perdomo Hernández**

Independent Software Developer

GitHub: https://github.com/Daniel1837657

# 🌿 Breathe Canvas

**A calm, minimal, and beautiful meditative web application.**

Breathe Canvas is a single-page breathing guide designed to feel like a high-end wellness spa app. It integrates therapeutic binaural beats, generative visual art, and structured breathing patterns to help you destress and find your focus.

![Breathe Canvas](https://img.shields.io/badge/Status-Active-success)
![Tech Stack](https://img.shields.io/badge/Tech-HTML%20%7C%20CSS%20%7C%20JS-blue)
![Web Audio API](https://img.shields.io/badge/API-Web%20Audio-orange)

## ✨ Features

*   **Guided Breathing Patterns:** Choose between popular patterns like `4-7-8` (Stress Relief), `Box` (4-4-4-4 for focus), and `5-5` (Beginners).
*   **Dynamic Visualizer:** The central breathing circle scales and shifts colors smoothly (teal to lavender to cream) to guide your breath, accompanied by expanding ripple rings.
*   **Therapeutic Binaural Beats:** Uses the Web Audio API to deliver a 10Hz Alpha brainwave beat (100Hz Left / 110Hz Right) layered over deep, filtered ocean noise. *(Use headphones for the full effect!)*
*   **Post-Session Dashboard:** After ending your session, view a sleek slide-up dashboard featuring a simulated Heart Rate Variability (HRV) gauge.
*   **Generative Breath Trace:** Your exact breathing phases during the session are plotted onto an HTML5 Canvas as a smooth, continuous sine wave.
*   **Progress Tracking:** `localStorage` saves your total lifetime sessions and cumulative mindful minutes.
*   **Tab Emojis:** The browser tab dynamically updates with emojis (🌿 / ⏸️ / 💨) so you can follow the breathing phases even while in another tab.

## 🛠️ Technology Stack

*   **Core:** Pure HTML5, CSS3, Vanilla JavaScript. Zero external framework dependencies.
*   **Styling:** Custom CSS with soft gradients, drop shadows, CSS custom properties (`var()`), and smooth transitions.
*   **Fonts:** Google Fonts "Playfair Display" (elegant headers) and "Inter" (clean UI).
*   **Graphics:** HTML5 `<canvas>` for background floating particles and post-session sine wave tracing. SVG for the precise circular progress arc and gauge.
*   **Audio Processing:** Advanced Web Audio API (`AudioContext`, `StereoPannerNode`, `OscillatorNode`, `BiquadFilterNode`, `AudioBufferSourceNode`).

## 🚀 Running Locally

You can run this project locally with any simple HTTP server.

1.  Clone the repository:
    ```bash
    git clone https://github.com/norriy0u/breathecanvas.git
    cd breathecanvas
    ```
2.  Start a local server. For example, using Node.js `http-server`:
    ```bash
    npx http-server .
    ```
3.  Open your browser and navigate to the provided local URL (e.g., `http://localhost:8080`).

## 🎨 Design Philosophy

The visual theme avoids the "clinical" look often found in medical apps, opting instead for organic shapes, low opacity layers, and a highly polished off-white/pale mint color palette. It’s designed to lower stress just by looking at it.

## 📜 License

This project is open-source and available under the MIT License.

# ⏰ 1 Stay Awake Timer

A lightweight userscript that prevents your screen from dimming or auto-locking while reading, monitoring pages, or watching content on **desktop and mobile browsers** (Chrome & Firefox).

### 💡 The Idea & How It Works
Mobile browsers aggressively turn off the screen after a few seconds of inactivity, forcing you to constantly tap the display. **1 Stay Awake Timer** solves this cleanly without draining battery with hidden videos or fake mouse movements:
* Under the hood, it leverages the native browser **[Screen Wake Lock API](https://mozilla.org)** (`navigator.wakeLock`) to request the OS to keep the display awake.
* It injects a non-intrusive, floating widget directly on the page so you always have visual control over your timer.

---

## ✨ Features
* ⏱️ **Flexible Timers:** Quick presets (**15**, **30**, **60** minutes) or custom duration.
* ♾️ **Always On Mode:** Keeps the screen awake indefinitely until manually turned off.
* 🎬 **Auto on Video:** Automatically prevents screen sleep whenever a video is present on the page.
* 🕰️ **Dual Display:** Switch between a **digital** or **analog** countdown directly on the floating logo.
* 🔔 **Bell Alarm:** Optional audio alert with popup notification when time is up (*Hotel bell*, *Classic bell*, or *Shift bell*).
* 🎨 **Customizable UI:** Adjust colors, widget size, and background opacity to match any website.

---

## 📲 Installation
1. Install a userscript manager on your browser:
   * **Desktop:** [Tampermonkey](https://tampermonkey.net) or [Violentmonkey](https://github.io).
   * **Mobile (Android):** Firefox (126+) or Kiwi Browser with Tampermonkey / Violentmonkey.
2. Click here to install directly: **[Install 1-stay-awake-timer.user.js](https://github.com)** *(or get it on [Greasy Fork](https://greasyfork.org))*.

---

## 🚀 Usage

### Floating Widget Controls
* **Tap / Click the logo:** Start or pause the timer.
* **Drag the logo:** Move it anywhere on the screen.
* **`_` button:** Minimize the widget.
* **`×` button:** Turn the script off for the current session.

### Timer & Menu Options
* Open your userscript manager menu (**Tampermonkey / Violentmonkey icon**) on any page to access **Settings**, **Show / hide logo**, or **Enable / disable script**.
* Select a preset (**15**, **30**, **60**) or enter custom minutes, then press **START**.
* Use **STOP** to reset or **RESTART** to begin again from the full duration.

---

## ⚠️ Notes & Compatibility
* **System Limitations:** Because it relies on the standard *Screen Wake Lock API* rather than simulating keyboard/mouse inputs, it prevents screen dimming and mobile auto-lock, but **cannot override strict corporate/OS inactivity locks** (e.g., Windows group policies).
* **Requirements:** Requires **Firefox 126+** or a modern version of **Chrome / Chromium** (desktop or mobile) over `HTTPS`.

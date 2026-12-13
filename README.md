# ⏰ 1 Stay Awake Timer

A lightweight userscript that keeps your screen awake **while you are using it** and lets it sleep normally when you are not. Works on **Firefox and Chrome**, desktop and mobile.

### 💡 The Idea
Set a time, for example 15 minutes. The script simulates screen use for that time:
* **Any activity** (touch, mouse move, scroll, new video) **restarts the countdown**.
* **No activity** until the end: the lock is released and the screen dims and turns off **normally**. Safe if you fall asleep watching a video.

It uses the native **[Screen Wake Lock API](https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API)** (`navigator.wakeLock`). No hidden videos, no fake input.

---

## ✨ Features
* ⏱️ **Timers:** presets **15** (default), **30**, **60** minutes, or a custom value.
* 🔄 **Activity restart:** touch, move, scroll or a new video restarts the countdown.
* 🟩 **Border around the player:** on by default, can be turned off. It changes color as time runs out: white, green, yellow, red. Optional flash in the last 30 seconds.
* ♾️ **Always On:** keeps the screen awake until you turn it off.
* 🎬 **Auto on video:** keeps the screen awake while a video is on the page (off by default).
* 🔔 **Optional alert at the end:** popup (movable) and bell sound (*Hotel*, *Classic*, *Shift*). Both are off by default. The alert never keeps the screen on.
* 🕰️ **Optional on-page logo:** digital or analog countdown, movable, colors and size adjustable. Hidden by default.
* ♿ **Color-blind palette:** switch the border to white, blue, orange, red in Settings.

Default setup is fully passive: no logo, no popup, no sound. Only the menu and the border.

---

## 📲 Installation
1. Install a userscript manager:
   * **Desktop:** [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
   * **Android:** Firefox with Tampermonkey or Violentmonkey.
2. Install [`1-stay-awake-timer.user.js`](https://github.com/bartopanzer/stay-awake-timer/raw/main/1-stay-awake-timer.user.js) or get it from **Greasy Fork**.

---

## 🚀 Usage

### Userscript manager menu
Open the Tampermonkey / Violentmonkey menu on any page:
* **Start timer** / **Stop timer**
* **Always On: toggle**
* **Settings**
* **Show / hide logo**

### Settings
* Duration: 15 / 30 / 60 or custom minutes.
* Mode: Always On, Auto on video.
* Border: on/off, flash, color-blind palette.
* Alert: popup, sound, tone, volume, test.
* Logo: show, buttons, digital / analog, size, colors, opacity.
* Info: links, diagnostics (**Copy** to report a problem), **Reset settings**.

### Optional logo
* **Tap the logo:** start / stop the timer.
* **Drag:** move it. **`_`** minimizes it. **`×`** hides it (use **Show / hide logo** to bring it back).

---

## ⚠️ Notes
* The screen stays on only while the **tab is visible**. It is released in the background and in **Picture-in-Picture**. The border is not shown in Picture-in-Picture.
* It **cannot override** OS or work policies (for example Windows group policies) or presence status in apps such as Teams.
* Requires **Firefox 126+** or a modern **Chrome / Chromium**, over `HTTPS`.
* Found a problem? Open **Settings → Info → Copy** and send it in an [issue](https://github.com/bartopanzer/stay-awake-timer/issues).

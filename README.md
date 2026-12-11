# 1 Stay Awake Timer

Keeps your screen on with a countdown timer. Works on Firefox and Chrome, desktop and mobile.

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/) or Violentmonkey.
2. Open `1-stay-awake-timer.user.js` and click **Install**.

## Use

- Open the Tampermonkey menu on any page: **Settings**, **Show / hide logo**, **Enable / disable script**.
- Pick 15, 30, 60 or a custom number of minutes, then press **START**. **STOP** resets it. **RESTART** begins again from the full time.
- **Always On** keeps the screen on until you turn it off.
- **Auto on video** keeps the screen on while a video is on the page.
- Tap the logo to start or stop. Drag it to move it. Use `_` to minimize and `×` to turn the script off.

## Features

- Digital or analog countdown
- Bell alarm with a popup: hotel bell, classic bell or shift bell
- Custom colors, size and background opacity

## Notes

- Uses the Screen Wake Lock API. It keeps the screen on but does not simulate mouse or keyboard activity, so it cannot stop an OS or work lock after inactivity.
- Needs Firefox 126+ or a recent Chrome.

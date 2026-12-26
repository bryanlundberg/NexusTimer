# <img src="./.github/images/branding_v5.avif" width="100%" alt="NexusTimer, the all-in-one platform for speedcubing" />

<div align="center">
  <p align="center">
    <strong>NexusTimer</strong> is a free, open source timer for people who solve cubes fast.
<br />
Time your solves, learn algorithms, race your friends and see if you are really improving.
    <br />
    <a href="https://nexustimer.com">Open the timer</a>
    ·
    <a href="https://discord.gg/eCgTKcavec">Join the Discord</a>
    ·
    <a href="https://github.com/bryanlundberg/NexusTimer/issues">Report a bug or ask for a feature</a>
  </p>
</div>

<div align="center">
  <a href="https://github.com/bryanlundberg/NexusTimer/graphs/contributors">
    <img src="https://img.shields.io/github/contributors/bryanlundberg/NexusTimer.svg?style=for-the-badge" alt="Contributors">
  </a>
  <a href="https://github.com/bryanlundberg/NexusTimer/network/members">
    <img src="https://img.shields.io/github/forks/bryanlundberg/NexusTimer.svg?style=for-the-badge" alt="Forks">
  </a>
  <a href="https://github.com/bryanlundberg/NexusTimer/stargazers">
    <img src="https://img.shields.io/github/stars/bryanlundberg/NexusTimer?style=for-the-badge" alt="Stargazers">
  </a>
  <a href="https://github.com/bryanlundberg/NexusTimer/issues">
    <img src="https://img.shields.io/github/issues/bryanlundberg/NexusTimer.svg?style=for-the-badge" alt="Issues">
  </a>
  <a href="https://github.com/bryanlundberg/NexusTimer/blob/main/LICENSE">
    <img src="https://img.shields.io/github/license/bryanlundberg/NexusTimer.svg?style=for-the-badge" alt="GPL v3 License">
  </a>
</div>

<div align="center">
  <a href="https://play.google.com/store/apps/details?id=com.nexustimer">
    <img src="./.github/images/gp.avif" alt="Get it on Google Play" height="60">
  </a>
</div>

---

## What is NexusTimer?

Speedcubing is solving the Rubik's Cube as fast as you can. In the clip below, [Feliks Zemdegs](https://www.worldcubeassociation.org/persons/2009ZEMD01) shows what that looks like when you are very, very good at it.

<div align="center">
  <img src="https://raw.githubusercontent.com/bryanlundberg/NexusTimer/main/.github/images/wr.gif" alt="Feliks Zemdegs solving a Rubik's Cube">
</div>

NexusTimer is where you practice for that. It runs in your browser, on your computer or your phone, and you don't need an account to start. It also keeps timing without internet and saves every solve on your device.

Everything you practice with is free, has no ads, and we never sell your data.

## What you can do with it

- **Time your solves** with the keyboard, the touch screen, a Stackmat or a Bluetooth timer.
- **Connect a smart cube** from GAN, MoYu or QiYi. Every turn is recorded, so you can replay a solve and see where you lost time.
- **Learn algorithms** from sets like OLL and PLL, and drill them in the trainer until they stick.
- **Race other people** in live rooms, where everyone gets the same scramble.
- **Share your profile** with your best times, your cubes and your progress, and compare it with a friend's.
- **Use it in your language.** It is available in 17.

## Every cube keeps its own history

Most timers put all your 3x3 solves in one pile. Then you buy a new cube, and you can no longer tell whether you got faster or the cube did.

NexusTimer keeps both: the totals for each category, and the bests, averages and solves of each cube you own. When you move on to a new main, the old one keeps its records, and you can go back to them whenever you want.

## The libraries behind it

We ended up writing a good part of the cubing code ourselves, and all of it is open source too.

| Library | What it does |
| --- | --- |
| [cubelet](https://github.com/bryanlundberg/NexusTimer/tree/main/packages/cubelet) | Draws every puzzle you see in the app, in 2D and 3D, from scramble previews to replays. TypeScript and WebGL, with no dependencies. |
| [tnoodle-lib-rs](https://github.com/bryanlundberg/NexusTimer/tree/main/crates/tnoodle-lib-rs) | Creates the scrambles. It is a Rust port of [tnoodle-lib](https://github.com/thewca/tnoodle-lib), the library inside the official WCA scrambler, and runs as WebAssembly. |
| [cube-solver-rs](https://github.com/bryanlundberg/NexusTimer/tree/main/crates/cube-solver-rs) | Finds the cross and xcross hints, and the moves that take you from one trainer case to the next. Also Rust and WebAssembly. |
| [cube-state-engine](https://github.com/bryanlundberg/cube-state-engine) | Follows a cube move by move and knows when you finish each step. It powers the virtual cube, smart cubes and solve analysis. |
| [smartcube-web-bluetooth](https://github.com/bryanlundberg/smartcube-web-bluetooth) | Talks to smart cubes over Bluetooth. It is our fork of [poliva/smartcube-web-bluetooth](https://github.com/poliva/smartcube-web-bluetooth). |

## Want to help?

Please do. You can report a bug, fix a translation, suggest an idea or send code. Most new features start as a message on [Discord](https://discord.gg/eCgTKcavec) or an [issue](https://github.com/bryanlundberg/NexusTimer/issues) here.

If you want to run the project on your computer, the [contributing guide](https://github.com/bryanlundberg/NexusTimer/blob/main/CONTRIBUTING.md) takes you through it step by step.

## License

NexusTimer is under the [GNU General Public License v3.0](https://github.com/bryanlundberg/NexusTimer/blob/main/LICENSE). You can use it, change it and share it, as long as what you share stays open under the same license.

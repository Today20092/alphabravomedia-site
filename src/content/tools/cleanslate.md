---
order: 2
name: "CleanSlate"
job: "Remove microphone bleed"
summary: "Turns each podcast mic down while its speaker is silent."
level: "headline"
plate: "green"
runs: "Windows, macOS and Linux"
action:
  label: "Download CleanSlate"
  href: https://github.com/Today20092/podcast-bleed-reducer#download
source: https://github.com/Today20092/podcast-bleed-reducer
license: MIT
steps:
  - title: "Import your tracks"
    text: "One microphone per speaker, already in sync. CleanSlate doesn't line them up for you."
  - title: "Show it who's talking"
    text: "Mark a solo example for each speaker, and one stretch of room tone."
  - title: "Analyze"
    text: "It works through the whole recording, including the parts you didn't mark."
  - title: "Compare"
    text: "Listen to Original, Processed and Removed. Add examples or adjust the gain where it got something wrong."
  - title: "Export"
    text: "Save processed WAVs, and keep the project if you want to change it later."
---

When two people share a room, each microphone also picks up the other person. CleanSlate learns from a few examples of who is speaking, then lowers each mic while its own speaker is quiet. Everything runs on your computer, without an internet connection.

It's free. If it helps your podcast, you can make an optional donation from its GitHub page.

## Before you rely on it

- Listen to the result before you export, especially to Removed. The analysis is an estimate and can be wrong.
- Windows and macOS may ask you to approve the app the first time, because the downloads aren't signed or notarized.
- You need Windows 11, macOS 13 or newer, or a recent 64-bit Linux such as Ubuntu 22.04.

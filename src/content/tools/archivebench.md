---
order: 3
name: "ArchiveBench"
job: "Shrink finished projects"
summary: "Finds how small you can save old footage before it looks worse, tested on your own clips."
level: "headline"
plate: "red"
runs: "Windows. macOS and Linux are experimental"
action:
  label: "Get ArchiveBench"
  href: https://github.com/Today20092/ArchiveBench#install
source: https://github.com/Today20092/ArchiveBench
license: MIT
steps:
  - title: "Install it"
    text: "It's a command-line tool. You need uv and a full FFmpeg build with libvmaf."
  - title: "Pick sample clips"
    text: "Choose clips with motion, fine detail and dark or noisy scenes."
  - title: "Run the comparison"
    text: "It encodes short sections within a time limit you set."
  - title: "Read the report"
    text: "Compare file size, quality score and encoding time, with side-by-side stills."
  - title: "Archive with a preset"
    text: "Save the settings you accept and use them on whole projects."
---

Re-encoding camera footage saves space, but every codec and quality setting gives a different mix of picture quality, file size and time. ArchiveBench measures that mix on your clips and your computer, then makes checked copies with the settings you choose.

## Before you rely on it

- Results apply to the footage you tested. Another camera or a noisier scene can need different settings.
- Your originals stay until you accept the copies and approve the exact list of files to delete.
- Windows is the tested platform.

You can also archive inside Resolve. Read [how I archive DaVinci Resolve projects](/blog/davinci-resolve-media-management-archive-workflow/).

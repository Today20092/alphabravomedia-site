---
order: 1
name: "False Color LUT Builder"
job: "Check my exposure"
summary: "See exposure as color on your camera or monitor."
level: "headline"
plate: "blue"
runs: "Runs in your browser"
action:
  label: "Open LUT Builder"
  href: https://today20092.github.io/lut_builder/
source: https://github.com/Today20092/lut_builder
license: MIT
steps:
  - title: "Match your camera"
    text: "Choose the log and gamut you record in, your display, and a cube size your camera or monitor accepts."
  - title: "Pick how to measure"
    text: "Use stops around 18% gray, IRE signal levels, or continuous color zones."
  - title: "Set the colors"
    text: "Adjust the bands or start from a palette."
  - title: "Save the LUT"
    text: "Generate a .cube file. Export JSON too if you want a backup of your setup."
  - title: "Check it on camera"
    text: "Load the LUT, then confirm it against a gray reference before you rely on it."
---

Set the exposure bands and colors for your camera, then download a `.cube` file. There's no account and nothing to install, and the calculations run on your device.

## Before you rely on it

- These LUTs are for checking exposure. They aren't a finished look or a grade.
- A red area doesn't prove the sensor is clipping. Check the signal path and a gray reference first.
- Saved palettes and presets stay in the browser you made them in. Export JSON to keep a copy.

New to false color? Read [how to use a false color LUT](/blog/false-color-lut-generator/).

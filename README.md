# PilateWave

A modern web experience with scroll-controlled hero animation.

## Features

- Scroll-based GIF/video animation that plays forward on scroll down and rewinds on scroll up
- Fixed hero section with smooth scroll interactions
- Modern, responsive design

## Setup

1. Add your GIF file as `hero.gif` in the root directory
   - For best results with rewind functionality, consider converting your GIF to a video format (MP4, WebM)
   - If using a video, update the `src` attribute in `index.html` to point to your video file

2. Open `index.html` in a web browser

## Converting GIF to Video (Recommended)

For better control over playback and rewind functionality:

```bash
# Using ffmpeg
ffmpeg -i hero.gif -vf "fps=30,scale=1920:-1" -c:v libx264 -pix_fmt yuv420p hero.mp4
```

Then update `index.html` to use `hero.mp4` instead of `hero.gif`.

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Video format recommended for best rewind experience

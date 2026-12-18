---
title: "A tour of rich media on this blog"
date: 2026-12-14 09:00:00 -0600
tags: ["blog", "how-to"]
source: "drop/2026-12-14-a-tour-of-rich-media/"
---
This post was made by dropping one folder into `blog/drop/`: this Markdown file and the pictures, video and audio beside it. No front matter and no HTML were needed for most of it. The converter copied every media file into the blog and pointed the links at the copies.

## A single picture

Put the file name on its own line. Text after a vertical bar becomes the caption.

/blog/media/a-tour-of-rich-media-on-this-blog/cover.jpg | A Mandelbrot set, drawn by ffmpeg for this sample.

Standard Markdown works as well: ![A spiral deep in the Mandelbrot set, set with inline Markdown](/blog/media/a-tour-of-rich-media-on-this-blog/gallery/spiral.jpg)

## A gallery

Wrap image lines in `::: gallery` and `:::`. Each picture opens full size when clicked.

::: gallery
/blog/media/a-tour-of-rich-media-on-this-blog/gallery/spiral.jpg | Seahorse valley, deeper in the set
/blog/media/a-tour-of-rich-media-on-this-blog/gallery/rule-110.jpg | Rule 110, a one-dimensional cellular automaton
/blog/media/a-tour-of-rich-media-on-this-blog/gallery/life.jpg | Conway's Game of Life after sixty generations
:::

## Local video

A video file on its own line gets a player. This four-second clip lives in the post's folder.

/blog/media/a-tour-of-rich-media-on-this-blog/zoom.mp4 | A short zoom into the Mandelbrot set.

## Audio

Audio files work the same way.

/blog/media/a-tour-of-rich-media-on-this-blog/chord.mp3 | An A major chord, six seconds.

## Any embed code

Paste HTML from any site that offers an embed, such as a map, a form or a slide deck, and it is kept as written. This is an OpenStreetMap embed of Chicago:

<iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-87.70%2C41.85%2C-87.58%2C41.92&amp;layer=mapnik" height="360" title="Map of downtown Chicago" loading="lazy"></iframe>

For a player that should keep a 16:9 shape, wrap it in a figure with the class `media-embed`:

<figure class="media-embed"><iframe src="https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ" title="Big Buck Bunny, by the Blender Foundation" loading="lazy" allowfullscreen></iframe></figure>

YouTube and Vimeo need no embed code at all. See [the plain text sample](/blog/2026/12/writing-a-post-from-a-plain-text-file/) for that.

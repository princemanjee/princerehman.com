/**
 * Rich media for posts, with no HTML needed.
 *
 * Before a post's Markdown is rendered, every line that holds nothing but a
 * URL or a media path becomes an embed:
 *
 *   https://www.youtube.com/watch?v=ID     YouTube player (privacy-enhanced)
 *   https://youtu.be/ID, /shorts/ID        YouTube (shorts play vertical)
 *   https://vimeo.com/ID                   Vimeo player
 *   photo.jpg / .png .gif .webp .avif .svg figure with a lazy-loaded image
 *   clip.mp4 / .webm .mov .m4v .ogv        video player
 *   song.mp3 / .m4a .ogg .oga .wav .flac   audio player
 *   https://any.other/page                 a plain link
 *
 * Add a caption after a vertical bar:  photo.jpg | The harbour at dawn
 *
 * A gallery is a block of image lines between ::: gallery and ::: on their
 * own lines. Lines inside fenced code blocks and HTML blocks are left alone,
 * and any HTML (iframes, embed codes, <video>) passes through as written.
 *
 * This is a line-for-line port of the blog's earlier Jekyll plugin
 * (archive/blog-hyperreal/_plugins/rich_media.rb), so posts written for that
 * plugin produce the same markup here.
 */

const IMAGE = /\.(jpe?g|png|gif|webp|avif|svg)(\?.*)?$/i;
const VIDEO = /\.(mp4|webm|mov|m4v|ogv)(\?.*)?$/i;
const AUDIO = /\.(mp3|m4a|aac|ogg|oga|wav|flac)(\?.*)?$/i;
const TARGET = /^(?:https?:\/\/\S+|\/\S+|[\w.\-/%]+\.\w{2,5}(?:\?\S*)?)$/;
const VIDEO_TYPES: Record<string, string> = {
  mp4: "video/mp4",
  m4v: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
  ogv: "video/ogg",
};

export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** [target, caption] when the line is a lone media line, else null. */
export function parseMediaLine(line: string): [string, string | undefined] | null {
  const text = line.trim();
  if (!text) return null;

  const bar = text.match(/\s+\|\s+/);
  let target = (bar ? text.slice(0, bar.index) : text).trim();
  const caption = bar ? text.slice((bar.index ?? 0) + bar[0].length).trim() : undefined;
  // Allow <https://...> autolink syntax too.
  if (target.startsWith("<") && target.endsWith(">")) target = target.slice(1, -1);
  if (!TARGET.test(target)) return null;
  if (!(target.startsWith("http") || IMAGE.test(target) || VIDEO.test(target) || AUDIO.test(target))) {
    return null;
  }
  return [target, caption];
}

function youtubeId(url: string): string | null {
  const m =
    url.match(/^https?:\/\/(?:www\.|m\.)?youtube\.com\/watch\?(?:.*&)?v=([\w-]{6,})/) ||
    url.match(/^https?:\/\/youtu\.be\/([\w-]{6,})/) ||
    url.match(/^https?:\/\/(?:www\.)?youtube\.com\/(?:embed|live)\/([\w-]{6,})/);
  return m ? m[1] : null;
}

function youtubeShort(url: string): string | null {
  const m = url.match(/^https?:\/\/(?:www\.)?youtube\.com\/shorts\/([\w-]{6,})/);
  return m ? m[1] : null;
}

function youtubeStart(url: string): string | null {
  const m = url.match(/[?&]t=(\d+)s?/);
  return m ? m[1] : null;
}

function vimeoId(url: string): string | null {
  const m = url.match(/^https?:\/\/(?:www\.)?(?:player\.)?vimeo\.com\/(?:video\/)?(\d+)/);
  return m ? m[1] : null;
}

function figcaption(caption?: string): string {
  return caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : "";
}

function iframe(src: string, title: string, extraClass = ""): string {
  return (
    `<figure class="media-embed${extraClass}"><iframe src="${escapeHtml(src)}" title="${escapeHtml(title)}" loading="lazy" ` +
    `allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen" ` +
    `referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></figure>`
  );
}

function baseName(src: string): string {
  const file = src.split("?")[0].split("/").pop() ?? "";
  return file.replace(/\.[^.]*$/, "");
}

function image(src: string, caption?: string, link = false): string {
  const alt = caption || baseName(src).replace(/[-_]/g, " ");
  let img = `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async">`;
  if (link) img = `<a href="${escapeHtml(src)}">${img}</a>`;
  return `<figure class="media-image">${img}${figcaption(caption)}</figure>`;
}

/** The markup for one lone media line. */
export function renderMedia(target: string, caption?: string): string {
  let html: string;
  let id: string | null;
  if ((id = youtubeId(target))) {
    const start = youtubeStart(target);
    html = iframe(
      `https://www.youtube-nocookie.com/embed/${id}${start ? `?start=${start}` : ""}`,
      caption || "YouTube video",
    );
  } else if ((id = youtubeShort(target))) {
    html = iframe(`https://www.youtube-nocookie.com/embed/${id}`, caption || "YouTube Short", " media-embed--vertical");
  } else if ((id = vimeoId(target))) {
    html = iframe(`https://player.vimeo.com/video/${id}?dnt=1`, caption || "Vimeo video");
  } else if (IMAGE.test(target)) {
    return image(target, caption);
  } else if (VIDEO.test(target)) {
    const ext = (target.match(VIDEO)?.[1] ?? "").toLowerCase();
    const type = VIDEO_TYPES[ext];
    return (
      `<figure class="media-video"><video controls preload="metadata" playsinline>` +
      `<source src="${escapeHtml(target)}"${type ? ` type="${type}"` : ""}>` +
      `<a href="${escapeHtml(target)}">Download the video</a></video>${figcaption(caption)}</figure>`
    );
  } else if (AUDIO.test(target)) {
    return (
      `<figure class="media-audio">${figcaption(caption)}<audio controls preload="metadata" src="${escapeHtml(target)}">` +
      `<a href="${escapeHtml(target)}">Download the audio</a></audio></figure>`
    );
  } else {
    return `<p class="media-link"><a href="${escapeHtml(target)}">${escapeHtml(caption || target)}</a></p>`;
  }
  return caption ? html.replace("</figure>", `${figcaption(caption)}</figure>`) : html;
}

function gallery(lines: string[]): string {
  const figs = lines
    .map((l) => parseMediaLine(l))
    .filter((p): p is [string, string | undefined] => p !== null && IMAGE.test(p[0]))
    .map(([target, caption]) => image(target, caption, true))
    .join("");
  return `<div class="media-gallery" role="group" aria-label="Gallery">${figs}</div>`;
}

/** Markdown needs a blank line around block HTML. */
const block = (html: string): string[] => ["", html, ""];

function splitLines(content: string): string[] {
  const lines = content.split(/\r?\n/);
  if (lines.length && lines[lines.length - 1] === "") lines.pop();
  return lines;
}

/** Turn lone media lines and gallery blocks into their markup. */
export function transformRichMedia(content: string): string {
  const out: string[] = [];
  let fence: string | null = null;
  let inHtml = false;
  let galleryLines: string[] | null = null;

  for (const line of splitLines(content)) {
    const stripped = line.trim();

    if (galleryLines) {
      if (stripped === ":::") {
        out.push(...block(gallery(galleryLines)));
        galleryLines = null;
      } else {
        galleryLines.push(line);
      }
      continue;
    }

    if (fence) {
      out.push(line);
      if (stripped.startsWith(fence)) fence = null;
      continue;
    }
    const fenceOpen = stripped.match(/^(```+|~~~+)/);
    if (fenceOpen) {
      fence = fenceOpen[1];
      out.push(line);
      continue;
    }

    // Inside a raw HTML block (started by a line opening with a tag),
    // leave lines alone until a blank line ends the block.
    if (inHtml) {
      out.push(line);
      if (!stripped) inHtml = false;
      continue;
    }
    if (stripped.startsWith("<") && !/^<https?:\/\//.test(stripped)) {
      inHtml = true;
      out.push(line);
      continue;
    }

    if (/^:::\s*gallery\s*$/i.test(stripped)) {
      galleryLines = [];
      continue;
    }

    // Indented lines are code blocks in Markdown; leave them.
    if (line.startsWith("    ") || line.startsWith("\t")) {
      out.push(line);
      continue;
    }

    const parsed = parseMediaLine(line);
    if (parsed) out.push(...block(renderMedia(parsed[0], parsed[1])));
    else out.push(line);
  }
  if (galleryLines) out.push(...block(gallery(galleryLines)));
  return out.join("\n") + "\n";
}

/** The first local or remote image a post shows, for cards and sharing. */
export function firstImage(content: string): string | null {
  for (const line of splitLines(content)) {
    const md = line.match(/!\[[^\]]*\]\(([^)\s]+)/);
    if (md) return md[1];
    const tag = line.match(/<img[^>]+src="([^"]+)"/i);
    if (tag) return tag[1];
    const parsed = parseMediaLine(line);
    if (parsed && IMAGE.test(parsed[0])) return parsed[0];
  }
  return null;
}

/** Which kinds of media a post carries, for the index cards. */
export function mediaKinds(content: string): string[] {
  const kinds: string[] = [];
  if (/youtube\.com|youtu\.be|vimeo\.com|<video|\.(mp4|webm|mov|m4v)\b/i.test(content)) kinds.push("video");
  if (/<audio|\.(mp3|m4a|wav|flac|oga?)\b/i.test(content)) kinds.push("audio");
  if (/^:::\s*gallery/im.test(content)) kinds.push("gallery");
  if (/<iframe/i.test(content)) kinds.push("embed");
  return kinds;
}

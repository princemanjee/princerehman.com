# frozen_string_literal: true

# Rich media for posts, with no Liquid or HTML needed.
#
# Before a post's Markdown is converted, every line that holds nothing but a
# URL or a media path becomes an embed:
#
#   https://www.youtube.com/watch?v=ID     YouTube player (privacy-enhanced)
#   https://youtu.be/ID, /shorts/ID        YouTube (shorts play vertical)
#   https://vimeo.com/ID                   Vimeo player
#   photo.jpg / .png .gif .webp .avif .svg figure with lazy-loaded image
#   clip.mp4 / .webm .mov .m4v .ogv         video player
#   song.mp3 / .m4a .ogg .oga .wav .flac    audio player
#   https://any.other/page                  a plain link
#
# Add a caption after a vertical bar:  photo.jpg | The harbour at dawn
#
# A gallery is a block of image lines between ::: gallery and ::: on their
# own lines. Lines inside fenced code blocks and HTML blocks are left alone,
# and any HTML (iframes, embed codes, <video>) passes through as written.
module RichMedia
  IMAGE = /\.(jpe?g|png|gif|webp|avif|svg)(\?.*)?\z/i
  VIDEO = /\.(mp4|webm|mov|m4v|ogv)(\?.*)?\z/i
  AUDIO = /\.(mp3|m4a|aac|ogg|oga|wav|flac)(\?.*)?\z/i
  TARGET = %r{\A(?:https?://\S+|/\S+|[\w.\-/%]+\.\w{2,5}(?:\?\S*)?)\z}
  VIDEO_TYPES = { "mp4" => "video/mp4", "m4v" => "video/mp4", "webm" => "video/webm",
                  "mov" => "video/quicktime", "ogv" => "video/ogg" }.freeze

  module_function

  def h(str)
    str.to_s.gsub("&", "&amp;").gsub("<", "&lt;").gsub(">", "&gt;").gsub('"', "&quot;")
  end

  # Returns [target, caption] when the line is a lone media line, else nil.
  def parse(line)
    text = line.strip
    return nil if text.empty?

    target, caption = text.split(/\s+\|\s+/, 2)
    target = target.strip
    # Allow <https://...> autolink syntax too.
    target = target[1..-2] if target.start_with?("<") && target.end_with?(">")
    return nil unless target.match?(TARGET)
    return nil unless target.start_with?("http") || target.match?(IMAGE) || target.match?(VIDEO) || target.match?(AUDIO)

    [target, caption&.strip]
  end

  def youtube_id(url)
    return Regexp.last_match(1) if url =~ %r{\Ahttps?://(?:www\.|m\.)?youtube\.com/watch\?(?:.*&)?v=([\w-]{6,})}
    return Regexp.last_match(1) if url =~ %r{\Ahttps?://youtu\.be/([\w-]{6,})}
    return Regexp.last_match(1) if url =~ %r{\Ahttps?://(?:www\.)?youtube\.com/(?:embed|live)/([\w-]{6,})}

    nil
  end

  def youtube_short(url)
    url =~ %r{\Ahttps?://(?:www\.)?youtube\.com/shorts/([\w-]{6,})} ? Regexp.last_match(1) : nil
  end

  def youtube_start(url)
    return nil unless url =~ /[?&]t=(\d+)s?/

    Regexp.last_match(1)
  end

  def vimeo_id(url)
    url =~ %r{\Ahttps?://(?:www\.)?(?:player\.)?vimeo\.com/(?:video/)?(\d+)} ? Regexp.last_match(1) : nil
  end

  def figcaption(caption)
    caption ? "<figcaption>#{h(caption)}</figcaption>" : ""
  end

  def iframe(src, title, extra_class = "")
    %(<figure class="media-embed#{extra_class}"><iframe src="#{h(src)}" title="#{h(title)}" loading="lazy" ) +
      %(allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen" ) +
      %(referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></figure>)
  end

  def image(src, caption, link: false)
    alt = caption || File.basename(src.split("?").first, ".*").tr("-_", " ")
    img = %(<img src="#{h(src)}" alt="#{h(alt)}" loading="lazy" decoding="async">)
    img = %(<a href="#{h(src)}">#{img}</a>) if link
    %(<figure class="media-image">#{img}#{figcaption(caption)}</figure>)
  end

  def render(target, caption)
    if (id = youtube_id(target))
      start = youtube_start(target)
      src = "https://www.youtube-nocookie.com/embed/#{id}#{start ? "?start=#{start}" : ""}"
      html = iframe(src, caption || "YouTube video")
    elsif (id = youtube_short(target))
      html = iframe("https://www.youtube-nocookie.com/embed/#{id}", caption || "YouTube Short", " media-embed--vertical")
    elsif (id = vimeo_id(target))
      html = iframe("https://player.vimeo.com/video/#{id}?dnt=1", caption || "Vimeo video")
    elsif target.match?(IMAGE)
      return image(target, caption)
    elsif (m = target.match(VIDEO))
      type = VIDEO_TYPES[m[1].downcase]
      return %(<figure class="media-video"><video controls preload="metadata" playsinline>) +
             %(<source src="#{h(target)}"#{type ? %( type="#{type}") : ""}>) +
             %(<a href="#{h(target)}">Download the video</a></video>#{figcaption(caption)}</figure>)
    elsif target.match?(AUDIO)
      return %(<figure class="media-audio">#{figcaption(caption)}<audio controls preload="metadata" src="#{h(target)}">) +
             %(<a href="#{h(target)}">Download the audio</a></audio></figure>)
    else
      return %(<p class="media-link"><a href="#{h(target)}">#{h(caption || target)}</a></p>)
    end
    caption ? html.sub("</figure>", "#{figcaption(caption)}</figure>") : html
  end

  def gallery(lines)
    items = lines.filter_map { |l| parse(l) }.select { |t, _| t.match?(IMAGE) }
    figs = items.map { |t, c| image(t, c, link: true) }.join
    %(<div class="media-gallery" role="group" aria-label="Gallery">#{figs}</div>)
  end

  # Kramdown needs a blank line around block HTML.
  def block(html)
    ["", html, ""]
  end

  def transform(content)
    out = []
    fence = nil
    in_html = false
    gallery_lines = nil

    content.each_line(chomp: true) do |line|
      stripped = line.strip

      if gallery_lines
        if stripped == ":::"
          out.concat(block(gallery(gallery_lines)))
          gallery_lines = nil
        else
          gallery_lines << line
        end
        next
      end

      if fence
        out << line
        fence = nil if stripped.start_with?(fence)
        next
      end
      if (m = stripped.match(/\A(```+|~~~+)/))
        fence = m[1]
        out << line
        next
      end

      # Inside a raw HTML block (started by a line opening with a tag),
      # leave lines alone until a blank line ends the block.
      if in_html
        out << line
        in_html = false if stripped.empty?
        next
      end
      if stripped.start_with?("<") && !stripped.match?(%r{\A<https?://})
        in_html = true
        out << line
        next
      end

      if stripped.match?(/\A:::\s*gallery\s*\z/i)
        gallery_lines = []
        next
      end

      # Indented lines are code blocks in Markdown; leave them.
      if line.start_with?("    ", "\t")
        out << line
        next
      end

      parsed = parse(line)
      if parsed
        out.concat(block(render(*parsed)))
      else
        out << line
      end
    end
    out.concat(block(gallery(gallery_lines))) if gallery_lines
    out.join("\n") + "\n"
  end

  # The first local or remote image a post shows, for cards and og:image.
  def first_image(content)
    content.each_line do |line|
      if (m = line.match(/!\[[^\]]*\]\(([^)\s]+)/)) then return m[1] end
      if (m = line.match(/<img[^>]+src="([^"]+)"/i)) then return m[1] end
      parsed = parse(line)
      return parsed[0] if parsed && parsed[0].match?(IMAGE)
    end
    nil
  end

  # Which kinds of media a post carries, for the index cards.
  def kinds(content)
    k = []
    k << "video" if content.match?(%r{youtube\.com|youtu\.be|vimeo\.com|<video|\.(mp4|webm|mov|m4v)\b}i)
    k << "audio" if content.match?(/<audio|\.(mp3|m4a|wav|flac|oga?)\b/i)
    k << "gallery" if content.match?(/^:::\s*gallery/i)
    k << "embed" if content.match?(/<iframe/i)
    k
  end
end

Jekyll::Hooks.register :posts, :pre_render do |post|
  next unless %w[.md .markdown .mdown].include?(post.extname.downcase)

  post.content = RichMedia.transform(post.content)
end

Jekyll::Hooks.register :site, :post_read do |site|
  site.posts.docs.each do |post|
    kinds = RichMedia.kinds(post.content)
    post.data["media_kinds"] = kinds unless kinds.empty? || post.data.key?("media_kinds")
    # The first picture becomes the card thumbnail and the social image.
    next if post.data["image"]

    first = RichMedia.first_image(post.content)
    next unless first

    # Store site-relative ("/media/...") so relative_url and jekyll-seo-tag add /blog once.
    base = site.config["baseurl"].to_s
    first = first.delete_prefix(base) if !base.empty? && first.start_with?("#{base}/")
    post.data["image"] = first
  end
end

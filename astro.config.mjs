import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://princerehman.com',
  output: 'static',
  build: {
    format: 'directory'
  },
  trailingSlash: 'ignore',
  markdown: {
    // Blog code blocks take their colours from CSS variables set in
    // src/styles/blog.css, so they follow the site's themes.
    shikiConfig: {
      theme: 'css-variables'
    }
  }
});

#!/usr/bin/env python3
"""Add (or refresh) the video block on each law page that has a rendered video.
Run from the repo root: python3 video-src/add-to-pages.py"""
import glob, html, os, re

for mp4 in sorted(glob.glob('assets/video/*.mp4')):
    slug = os.path.basename(mp4)[:-4]
    page = f'laws/{slug}.html'
    src = f'video-src/examples/{slug}/index.tsx'
    if not os.path.exists(page) or not os.path.exists(src):
        continue
    tsx = open(src).read()
    caps = re.search(r"before:\s*'([^']*)',\s*after:\s*'([^']*)'", tsx) or re.search(r'before:\s*"([^"]*)",\s*after:\s*"([^"]*)"', tsx)
    law = re.search(r'law="([^"]+)"', tsx)
    label = f'Video, about 15 seconds, no sound: {law.group(1) if law else slug}, before and after.'
    if caps:
        label += f' Before: {caps.group(1)} After: {caps.group(2)}'
    block = f'''  <figure class="law-film">
    <div class="law-film-box">
      <video src="../assets/video/{slug}.mp4" poster="../assets/video/{slug}.jpg" muted loop playsinline preload="none"
             aria-label="{html.escape(label, quote=True)}"></video>
      <button class="law-film-toggle" type="button">▶ Play</button>
    </div>
    <figcaption>Watch first: the problem, then the fix. Then try both versions yourself below.</figcaption>
  </figure>

'''
    s = open(page).read()
    s = re.sub(r'  <figure class="law-film">.*?</figure>\n\n', '', s, flags=re.S)
    anchor = '  <div class="toggle" role="group"'
    assert anchor in s, page
    s = s.replace(anchor, block + anchor, 1)
    open(page, 'w').write(s)
    print('video block:', page)

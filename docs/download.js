'use strict';

const releasesUrl = 'https://github.com/Optale-no/desktop-releases/releases/latest';
const ua = navigator.userAgent;
const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const download = document.querySelector('#download');
const releaseNote = document.querySelector('#release-note');
const install = document.querySelector('.install');
download.hidden = mobile;
document.querySelector('#computer-guidance').hidden = !mobile;
document.querySelector('#compatibility').hidden = mobile;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let animations = [];
let copies = [];

function transitionContent(update) {
  animations.forEach(animation => animation.cancel());
  copies.forEach(copy => copy.remove());
  animations = [];
  copies = [];
  if (reducedMotion.matches) {
    update();
    return;
  }
  const height = install.getBoundingClientRect().height;
  const targets = ['#download-meta', '#install-content'].map(selector => document.querySelector(selector));
  copies = targets.map(target => {
    const copy = target.cloneNode(true);
    copy.removeAttribute('id');
    copy.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    copy.querySelectorAll('[aria-live]').forEach(node => node.removeAttribute('aria-live'));
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
    copy.classList.add('crossfade-copy');
    Object.assign(copy.style, { top: `${target.offsetTop}px`, left: `${target.offsetLeft}px`, width: `${target.offsetWidth}px`, margin: '0' });
    return copy;
  });
  update();
  const timing = { duration: 240, easing: 'ease-out' };
  targets.forEach((target, index) => {
    const copy = copies[index];
    target.parentNode.append(copy);
    animations.push(target.animate([{ opacity: 0 }, { opacity: 1 }], timing));
    const fade = copy.animate([{ opacity: 1 }, { opacity: 0 }], timing);
    fade.onfinish = () => copy.remove();
    animations.push(fade);
  });
  animations.push(install.animate([{ height: `${height}px` }, { height: `${install.getBoundingClientRect().height}px` }], timing));
}

reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) {
    animations.forEach(animation => animation.cancel());
    copies.forEach(copy => copy.remove());
  }
});

function renderDownload(asset) {
  download.href = asset ? asset.browser_download_url : releasesUrl;
  download.replaceChildren(document.createTextNode(asset ? 'Download for Mac ' : 'View latest release '));
  const arrow = document.createElement('span');
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = asset ? '↓' : '↗';
  download.append(arrow);
  releaseNote.hidden = Boolean(asset);
  releaseNote.textContent = asset ? '' : 'The Mac download is not listed in the latest release.';
}

async function loadRelease() {
  try {
    const response = await fetch('https://api.github.com/repos/Optale-no/desktop-releases/releases/latest', { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error('Release unavailable');
    const release = await response.json();
    const asset = (release.assets || []).find(item => typeof item.name === 'string' && item.name.endsWith('-mac-universal.zip') && typeof item.browser_download_url === 'string');
    const date = new Date(release.published_at);
    const dateText = Number.isNaN(date.getTime()) ? 'Release date unavailable' : `Released ${date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}`;
    transitionContent(() => {
      document.querySelector('#release').textContent = `${release.tag_name || release.name || 'Latest release'} · ${dateText}`;
      renderDownload(asset);
    });
  } catch {
    transitionContent(() => {
      document.querySelector('#release').textContent = 'Release details are unavailable right now.';
      releaseNote.hidden = false;
      releaseNote.textContent = 'We could not load the latest release. Open the latest release on GitHub to check for downloads.';
    });
  }
}
loadRelease();

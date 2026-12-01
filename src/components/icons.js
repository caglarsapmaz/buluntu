import arrowClockwise from '@phosphor-icons/core/assets/regular/arrow-clockwise.svg?raw';
import arrowSquareOut from '@phosphor-icons/core/assets/regular/arrow-square-out.svg?raw';
import githubLogo from '@phosphor-icons/core/assets/regular/github-logo.svg?raw';
import linkedinLogo from '@phosphor-icons/core/assets/regular/linkedin-logo.svg?raw';
import magnifyingGlass from '@phosphor-icons/core/assets/regular/magnifying-glass.svg?raw';
import mapPin from '@phosphor-icons/core/assets/regular/map-pin.svg?raw';
import tray from '@phosphor-icons/core/assets/regular/tray.svg?raw';
import warning from '@phosphor-icons/core/assets/regular/warning.svg?raw';
import x from '@phosphor-icons/core/assets/regular/x.svg?raw';

const ICONS = {
  arrowClockwise,
  arrowSquareOut,
  githubLogo,
  linkedinLogo,
  magnifyingGlass,
  mapPin,
  tray,
  warning,
  x,
};

// SVG'ler paketle gelen sabit dosyalardır (Phosphor Icons, MIT);
// kullanıcı verisi buradan geçmez.
export function icon(name, { size = 20, label } = {}) {
  const tpl = document.createElement('template');
  tpl.innerHTML = ICONS[name].trim();
  const svg = tpl.content.firstElementChild;
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('class', 'icon');
  if (label) {
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', label);
  } else {
    svg.setAttribute('aria-hidden', 'true');
  }
  svg.setAttribute('focusable', 'false');
  return svg;
}

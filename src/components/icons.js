import backpack from '@phosphor-icons/core/assets/regular/backpack.svg?raw';
import bookOpen from '@phosphor-icons/core/assets/regular/book-open.svg?raw';
import headphones from '@phosphor-icons/core/assets/regular/headphones.svg?raw';
import info from '@phosphor-icons/core/assets/regular/info.svg?raw';
import key from '@phosphor-icons/core/assets/regular/key.svg?raw';
import mapPin from '@phosphor-icons/core/assets/regular/map-pin.svg?raw';
import tShirt from '@phosphor-icons/core/assets/regular/t-shirt.svg?raw';
import arrowRight from '@phosphor-icons/core/assets/regular/arrow-right.svg?raw';
import clock from '@phosphor-icons/core/assets/regular/clock.svg?raw';
import arrowDown from '@phosphor-icons/core/assets/regular/arrow-down.svg?raw';
import binoculars from '@phosphor-icons/core/assets/regular/binoculars.svg?raw';
import clockCountdown from '@phosphor-icons/core/assets/regular/clock-countdown.svg?raw';
import handshake from '@phosphor-icons/core/assets/regular/handshake.svg?raw';
import packageIcon from '@phosphor-icons/core/assets/regular/package.svg?raw';
import arrowClockwise from '@phosphor-icons/core/assets/regular/arrow-clockwise.svg?raw';
import magnifyingGlass from '@phosphor-icons/core/assets/regular/magnifying-glass.svg?raw';
import tray from '@phosphor-icons/core/assets/regular/tray.svg?raw';
import warning from '@phosphor-icons/core/assets/regular/warning.svg?raw';
import x from '@phosphor-icons/core/assets/regular/x.svg?raw';

const ICONS = {
  backpack,
  bookOpen,
  headphones,
  info,
  key,
  mapPin,
  tShirt,
  arrowRight,
  clock,
  arrowDown,
  binoculars,
  clockCountdown,
  handshake,
  package: packageIcon,
  arrowClockwise,
  magnifyingGlass,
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

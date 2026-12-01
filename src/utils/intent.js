// Sayfalar arası küçük niyet bayrağı: alt paneldeki "Listede ara" başka bir sayfadan
// tıklandığında, Eşyalar sayfası yüklenince arama kutusuna odaklanılır.
let searchFocusPending = false;

export const requestSearchFocus = () => {
  searchFocusPending = true;
};

export const consumeSearchFocus = () => {
  const pending = searchFocusPending;
  searchFocusPending = false;
  return pending;
};

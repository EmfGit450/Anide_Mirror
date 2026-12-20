/*
  Exists for bun hmr,
  and is the entry point
*/

import "./editor";

if (import.meta.hot) {
  import.meta.hot.accept(() => {
    window.location.reload();
  });
}

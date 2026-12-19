import { serve } from "bun";

import editor from "./editor.html";
import index from "../index.html";

const reqLoad = (req: Request) => {
  const url = new URL(req.url);
  return new Response(Bun.file("." + url.pathname));
};

serve({
  port: 8192,
  development: true,
  routes: {
    "/": editor,
    "/index": index,

    "/dist/*": reqLoad,
    "/css/*": reqLoad,
  },
});

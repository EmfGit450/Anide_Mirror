//@ts-ignore
import { serve } from "bun";
//@ts-ignore
import page from "./editor.html";

const server = serve({
  port: 8192,
  routes: {
    "/": page
  },
  development: {
    hmr: false,
    console: true
  }
});

console.log(`Live at ${server.url.href}`);

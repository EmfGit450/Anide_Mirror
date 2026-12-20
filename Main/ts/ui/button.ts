/*
  A function for creating buttons
*/

export function createButton(svgString: string) {
  const button = document.createElement("button");
  button.type = "button";
  button.classList.add("btn");

  const visual = document.createElement("span");
  visual.classList.add("btn-visual");

  const icon = document.createElement("span");
  icon.classList.add("btn-icon");

  let svg = svgString.trim();
  if (!/\bxmlns=/.test(svg)) {
    svg = svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  }

  const img = document.createElement("img");
  img.classList.add("btn-img");
  img.alt = "";
  img.draggable = false;
  img.decoding = "async";
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

  icon.append(img);
  visual.append(icon);
  button.append(visual);

  return { button, visual, icon, img };
}

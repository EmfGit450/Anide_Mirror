/*
  A function for creating buttons
  with svgs inside them
*/

export function createButton(svgString: string) {
  const button = document.createElement("button");
  button.type = "button";
  button.classList.add("btn");

  const visual = document.createElement("span");
  visual.classList.add("btn-visual");

  const icon = document.createElement("span");
  icon.classList.add("btn-icon");
  icon.innerHTML = svgString;

  visual.append(icon);
  button.append(visual);

  return { button, visual, icon };
}

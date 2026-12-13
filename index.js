document.addEventListener("DOMContentLoaded", (event) => {
  gsap.registerPlugin(TextPlugin)

  const description = document.querySelector(".description");

  gsap.to(description, {
    text: { value: "A tool to create, train, infer, and inspect multi-layer perceptrons visually" },
    duration: 2.5,
    ease: "none"
  });

  gsap.fromTo(".main-links a", {
    opacity: 0,
    y: 30
  }, {
    opacity: 1,
    pointerEvents: "auto",
    y: 0,
    stagger: 0.2,
    duration: 0.5,
    delay: 2.5,
    ease: "elastic.inOut"
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 940) {
      description.style.fontSize = "2.4rem";
    }
    else if (window.innerWidth <= 940) {
      description.style.fontSize = "2rem";
    }
  });

});

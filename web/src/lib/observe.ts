export function activity(detail: "compare"|"item"|"unit"|"amount"|"copy"|"share"|"native") {
  window.dispatchEvent(new CustomEvent("paljonkose-action",{detail}));
}

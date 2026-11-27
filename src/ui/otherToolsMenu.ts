/** Binds the Other tools disclosure: Escape, outside pointer, arrows, and focus. */
import { menuTransition, type MenuAction, type MenuState } from "../lib/tools/menu.ts";

export function mountOtherToolsMenu(doc: Document = document): void {
  const nav = doc.querySelector<HTMLElement>("[data-other-tools]");
  const button = nav?.querySelector<HTMLButtonElement>("[data-other-tools-button]");
  const list = nav?.querySelector<HTMLElement>("[data-other-tools-list]");
  if (!nav || !button || !list) return;
  const menuButton = button;
  const menuList = list;
  const menuNav = nav;
  const links = [...menuList.querySelectorAll<HTMLAnchorElement>("a[href]")];
  const current = links.findIndex((link) => link.getAttribute("aria-current") === "page");
  let open = false;
  let moving = false;

  function apply(action: MenuAction): void {
    const state: MenuState = { open, count: links.length, currentIndex: current >= 0 ? current : null };
    const result = menuTransition(state, action);
    moving = true;
    open = result.open;
    menuButton.setAttribute("aria-expanded", open ? "true" : "false");
    menuList.hidden = !open;
    if (result.focus === "button") menuButton.focus();
    else if (typeof result.focus === "number") links[result.focus]?.focus();
    placeMenu();
    moving = false;
  }

  function placeMenu(): void {
    menuList.style.position = "";
    menuList.style.top = "";
    menuList.style.left = "";
    menuList.style.right = "";
    menuList.style.width = "";
    menuList.style.maxHeight = "";
    menuList.style.overflow = "";
    if (!open || window.innerWidth > 720) return;
    const header = menuNav.closest("header");
    const bottom = header ? header.getBoundingClientRect().bottom : 64;
    menuList.style.position = "fixed";
    menuList.style.top = `${Math.round(bottom + 6)}px`;
    menuList.style.left = "12px";
    menuList.style.right = "12px";
    menuList.style.width = "auto";
    menuList.style.maxHeight = "70vh";
    menuList.style.overflow = "auto";
  }

  button.addEventListener("click", () => apply({ type: "toggle" }));
  button.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    apply({ type: "open-from-button", key: event.key });
  });
  list.addEventListener("keydown", (event) => {
    const index = links.findIndex((link) => link === doc.activeElement);
    if (event.key === "Escape") {
      event.preventDefault();
      apply({ type: "escape" });
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      apply({ type: "arrow", key: event.key, index });
      return;
    }
    if (event.key === "Home") {
      event.preventDefault();
      apply({ type: "home" });
      return;
    }
    if (event.key === "End") {
      event.preventDefault();
      apply({ type: "end" });
    }
  });
  doc.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !open) return;
    event.preventDefault();
    apply({ type: "escape" });
  });
  doc.addEventListener("pointerdown", (event) => {
    if (!open) return;
    const target = event.target;
    if (target instanceof Node && menuNav.contains(target)) return;
    apply({ type: "outside" });
  });
  window.addEventListener("resize", () => placeMenu());
  menuList.addEventListener("click", (event) => {
    if (!clickedLink(event.target)) return;
    // The click is already delivered, so hiding now does not cancel the link.
    if (open) apply({ type: "outside" });
  });
  menuNav.addEventListener("focusout", (event) => {
    if (moving || !open) return;
    const next = event.relatedTarget;
    if (next instanceof Node && menuNav.contains(next)) return;
    // A microtask runs before mouseup. Hiding the link at that moment makes the
    // browser drop the click, so the menu closes and the page never changes.
    setTimeout(() => {
      if (moving || !open) return;
      const active = doc.activeElement;
      if (active instanceof Node && menuNav.contains(active)) return;
      apply({ type: "outside" });
    }, 0);
  });
}

function clickedLink(target: EventTarget | null): Element | null {
  const element = target instanceof Element ? target : target instanceof Node ? target.parentElement : null;
  const link = element?.closest("a[href]") ?? null;
  return link?.tagName === "A" ? link : null;
}

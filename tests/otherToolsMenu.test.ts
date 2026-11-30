/**
 * The open Other tools menu must follow a link click.
 * Hiding the list between mousedown and mouseup makes the browser drop that click.
 */
import { afterEach, describe, expect, it } from "vitest";
import { OTHER_TOOL_LINKS } from "../src/lib/tools/menu.ts";
import { mountOtherToolsMenu } from "../src/ui/otherToolsMenu.ts";

class FakeNode {
  parentNode: FakeNode | null = null;
  parentElement: FakeElement | null = null;
  childNodes: FakeNode[] = [];
  listeners = new Map<string, Array<(event: FakeEvent) => void>>();

  contains(node: FakeNode | null): boolean {
    let current = node;
    while (current) {
      if (current === this) return true;
      current = current.parentNode;
    }
    return false;
  }

  addEventListener(type: string, listener: (event: FakeEvent) => void): void {
    const list = this.listeners.get(type) ?? [];
    list.push(listener);
    this.listeners.set(type, list);
  }

  append(child: FakeNode): void {
    child.parentNode = this;
    child.parentElement = this instanceof FakeElement ? this : this.parentElement;
    this.childNodes.push(child);
  }

  emit(type: string, init: { key?: string; relatedTarget?: FakeNode | null } = {}): FakeEvent {
    const event = new FakeEvent(type, this, init);
    const chain: FakeNode[] = [];
    let current: FakeNode | null = this;
    while (current) {
      chain.push(current);
      current = current.parentNode;
    }
    for (const node of chain) {
      for (const listener of node.listeners.get(type) ?? []) listener(event);
    }
    return event;
  }
}

class FakeElement extends FakeNode {
  tagName: string;
  hidden = false;
  style: Record<string, string> = {};
  private attrs = new Map<string, string>();
  owner: FakeDocument;

  constructor(owner: FakeDocument, tagName: string) {
    super();
    this.owner = owner;
    this.tagName = tagName.toUpperCase();
  }

  setAttribute(name: string, value: string): void {
    this.attrs.set(name, value);
  }

  getAttribute(name: string): string | null {
    return this.attrs.get(name) ?? null;
  }

  hasAttribute(name: string): boolean {
    return this.attrs.has(name);
  }

  matches(selector: string): boolean {
    if (selector === "a[href]") return this.tagName === "A" && this.hasAttribute("href");
    if (selector.startsWith("[") && selector.endsWith("]") && !selector.includes("=")) return this.hasAttribute(selector.slice(1, -1));
    return false;
  }

  closest(selector: string): FakeElement | null {
    let current: FakeNode | null = this;
    while (current) {
      if (current instanceof FakeElement && current.matches(selector)) return current;
      current = current.parentNode;
    }
    return null;
  }

  querySelector(selector: string): FakeElement | null {
    return this.querySelectorAll(selector)[0] ?? null;
  }

  querySelectorAll(selector: string): FakeElement[] {
    const found: FakeElement[] = [];
    const walk = (node: FakeNode) => {
      for (const child of node.childNodes) {
        if (child instanceof FakeElement) {
          if (child.matches(selector)) found.push(child);
          walk(child);
        }
      }
    };
    walk(this);
    return found;
  }

  focus(): void {
    const previous = this.owner.activeElement;
    if (previous === this) return;
    this.owner.activeElement = this;
    previous?.emit("focusout", { relatedTarget: this });
  }
}

class FakeEvent {
  type: string;
  target: FakeNode;
  key = "";
  relatedTarget: FakeNode | null = null;
  defaultPrevented = false;

  constructor(type: string, target: FakeNode, init: { key?: string; relatedTarget?: FakeNode | null }) {
    this.type = type;
    this.target = target;
    if (init.key) this.key = init.key;
    this.relatedTarget = init.relatedTarget ?? null;
  }

  preventDefault(): void {
    this.defaultPrevented = true;
  }
}

class FakeDocument extends FakeNode {
  body: FakeElement;
  activeElement: FakeElement | null;

  constructor() {
    super();
    this.body = new FakeElement(this, "body");
    this.append(this.body);
    this.activeElement = this.body;
  }

  querySelector(selector: string): FakeElement | null {
    return this.querySelectorAll(selector)[0] ?? null;
  }

  querySelectorAll(selector: string): FakeElement[] {
    const found: FakeElement[] = [];
    const walk = (node: FakeNode) => {
      for (const child of node.childNodes) {
        if (child instanceof FakeElement) {
          if (child.matches(selector)) found.push(child);
          walk(child);
        }
      }
    };
    walk(this);
    return found;
  }
}

interface MenuHandle {
  doc: FakeDocument;
  button: FakeElement;
  list: FakeElement;
  links: FakeElement[];
  open(): void;
  clickLink(link: FakeElement, relatedTarget: "link" | "none"): Promise<string | null>;
}

function installGlobals(): void {
  globalThis.Node = FakeNode as unknown as typeof globalThis.Node;
  globalThis.Element = FakeElement as unknown as typeof globalThis.Element;
  globalThis.window = {
    innerWidth: 1200,
    addEventListener() {},
    removeEventListener() {},
  } as unknown as Window & typeof globalThis;
}

function mountMenu(currentHref: string | null): MenuHandle {
  installGlobals();
  const doc = new FakeDocument();
  const nav = new FakeElement(doc, "nav");
  nav.setAttribute("data-other-tools", "");
  const button = new FakeElement(doc, "button");
  button.setAttribute("data-other-tools-button", "");
  button.setAttribute("aria-expanded", "false");
  const list = new FakeElement(doc, "ul");
  list.setAttribute("data-other-tools-list", "");
  list.hidden = true;
  const links = OTHER_TOOL_LINKS.map((item) => {
    const link = new FakeElement(doc, "a");
    link.setAttribute("href", item.href);
    if (item.href === currentHref) link.setAttribute("aria-current", "page");
    const itemEl = new FakeElement(doc, "li");
    itemEl.append(link);
    list.append(itemEl);
    return link;
  });
  nav.append(button);
  nav.append(list);
  doc.body.append(nav);
  mountOtherToolsMenu(doc as unknown as Document);

  return {
    doc,
    button,
    list,
    links,
    open() {
      button.emit("click");
    },
    async clickLink(link, relatedTarget) {
      link.emit("pointerdown");
      const previous = doc.activeElement;
      if (previous && previous !== link) {
        doc.activeElement = doc.body;
        previous.emit("focusout", { relatedTarget: relatedTarget === "link" ? link : null });
      }
      await Promise.resolve();
      if (list.hidden) return null;
      doc.activeElement = link;
      const event = link.emit("click");
      await new Promise((resolve) => setTimeout(resolve, 0));
      return event.defaultPrevented ? null : link.getAttribute("href");
    },
  };
}

afterEach(() => {
  delete (globalThis as { Node?: unknown }).Node;
  delete (globalThis as { Element?: unknown }).Element;
});

describe("Other tools menu clicks", () => {
  it("follows a tool link that was not already focused", async () => {
    const menu = mountMenu(null);
    menu.open();
    expect(menu.list.hidden).toBe(false);
    expect(menu.doc.activeElement).toBe(menu.links[0]);
    const href = await menu.clickLink(menu.links[2], "link");
    expect(href).toBe("/reverse-audio/");
    expect(menu.list.hidden).toBe(true);
    expect(menu.button.getAttribute("aria-expanded")).toBe("false");
  });

  it("follows a tool link when the blur does not name the next element", async () => {
    const menu = mountMenu("/reverse-audio/");
    menu.open();
    expect(menu.doc.activeElement).toBe(menu.links[2]);
    const href = await menu.clickLink(menu.links[3], "none");
    expect(href).toBe("/guess-the-word/");
    expect(menu.list.hidden).toBe(true);
  });

  it("follows the link that already has focus", async () => {
    const menu = mountMenu(null);
    menu.open();
    const href = await menu.clickLink(menu.links[0], "link");
    expect(href).toBe("/perfect-pitch-test/");
    expect(menu.list.hidden).toBe(true);
  });

  it("still closes for Escape, an outside pointer, and keeps arrow focus inside", async () => {
    const menu = mountMenu("/reverse-challenges/");
    expect(menu.links[4].getAttribute("aria-current")).toBe("page");
    menu.open();
    expect(menu.button.getAttribute("aria-expanded")).toBe("true");
    expect(menu.doc.activeElement).toBe(menu.links[4]);
    menu.links[4].emit("keydown", { key: "ArrowUp" });
    expect(menu.doc.activeElement).toBe(menu.links[3]);
    expect(menu.list.hidden).toBe(false);
    menu.links[3].emit("keydown", { key: "Home" });
    expect(menu.doc.activeElement).toBe(menu.links[0]);
    menu.links[0].emit("keydown", { key: "End" });
    expect(menu.doc.activeElement).toBe(menu.links[menu.links.length - 1]);
    menu.doc.body.emit("pointerdown");
    expect(menu.list.hidden).toBe(true);
    expect(menu.button.getAttribute("aria-expanded")).toBe("false");
    menu.open();
    menu.links[4].emit("keydown", { key: "Escape" });
    expect(menu.list.hidden).toBe(true);
    expect(menu.doc.activeElement).toBe(menu.button);
    expect(menu.button.getAttribute("aria-expanded")).toBe("false");
  });
});

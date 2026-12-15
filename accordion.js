class Accordion {
  constructor(el) {
    // storing elements
    this.el = el;
    this.summary = el.querySelector('.db-accordion-header');
    this.content = el.querySelector('div[id^="s-lg-box-collapse-"]');

    // storing animation
    this.animation = null;
    this.isClosing = false;
    this.isExpanding = false;

    this.summary.addEventListener('click', (e) => this.onClick(e));
  }

  onClick(e) {
    e.preventDefault();
    this.el.style.overflow = 'hidden';

    if (this.isClosing || !this.el.open) {
      this.open();
    } else if (this.isExpanding || this.el.open) {
      this.shrink();
    }
  }

  shrink() {
    this.isClosing = true;
    // visible height of the opened content (accordion-wrapper element)
    const startHeight = `${this.el.offsetHeight}px`;
    // height of the summary element
    const endHeight = `${this.summary.offsetHeight}px`;

    if (this.animation) {
      this.animation.cancel();
    }

    this.animation = this.el.animate(
      {
        height: [startHeight, endHeight],
      },
      {
        duration: 400,
        easing: 'ease-in-out',
      },
    );

    this.summary.setAttribute('aria-expanded', 'false');
    this.animation.onfinish = () => this.onAnimationFinish(false);
    this.animation.oncancel = () => {
      this.isClosing = false;
    };
  }

  open() {
    this.el.style.height = `${this.el.offsetHeight}px`;
    this.el.open = true;

    window.requestAnimationFrame(() => this.expand());
  }

  expand() {
    this.isExpanding = true;
    const startHeight = `${this.el.offsetHeight}px`;
    const endHeight = `${
      this.summary.offsetHeight + this.content.offsetHeight
    }px`;

    if (this.animation) {
      this.animation.cancel();
    }

    this.animation = this.el.animate(
      {
        height: [startHeight, endHeight],
      },
      {
        duration: 400,
        easing: 'ease-in-out',
      },
    );

    this.summary.setAttribute('aria-expanded', 'true');
    this.animation.onfinish = () => this.onAnimationFinish(true);
    this.animation.oncancel = () => {
      this.isExpanding = false;
    };
  }

  onAnimationFinish(open) {
    this.el.open = open;
    this.animation = null;
    this.isClosing = false;
    this.isExpanding = false;
    this.el.style.height = this.el.style.overflow = '';
  }
}

// Turns a LibGuides box into <div.db-accordion><details.db-accordion-wrapper><summary.db-accordion-header>title</summary>content</details></div>
const buildAccordion = (box) => {
  const title = box.querySelector('.s-lib-box-title');
  if (!title) return null;

  const details = document.createElement('details');
  details.classList.add('db-accordion-wrapper');

  const summary = document.createElement('summary');
  summary.classList.add('db-accordion-header');
  summary.setAttribute('aria-expanded', 'false');

  // everything in the box (title first) moves inside <details>
  const children = Array.from(box.children);
  box.appendChild(details);
  details.appendChild(summary);
  summary.appendChild(title);
  children.forEach((ch) => {
    if (ch !== title) details.appendChild(ch);
  });

  return details;
};

// Only guides tagged "database-guide" get accordions.
// Tags render as: #s-lg-guide-header-tags > span > ul > li > a (Bootstrap 5 markup)
const isDatabaseGuide = () =>
  Array.from(document.querySelectorAll('#s-lg-guide-header-tags a')).some(
    (a) => a.textContent.trim().toLowerCase() === 'database-guide',
  );

const initAccordions = () => {
  if (!isDatabaseGuide()) return;

  // boxes that contain link lists
  const listBoxes = document.querySelectorAll(
    ".s-lib-box:has(div[id^='s-lg-box-collapse-'] > .s-lib-box-content > * > ul[id^='s-lg-link-list'])",
  );

  // only boxes where every content item is a link list
  listBoxes.forEach((box) => {
    const content = box.querySelectorAll("div[id^='s-lg-box-collapse-'] > .s-lib-box-content > *");
    const contentLists = box.querySelectorAll(
      "div[id^='s-lg-box-collapse-'] > .s-lib-box-content > div:has(ul[id^='s-lg-link-list'])",
    );

    if (content.length === contentLists.length) {
      box.classList.add('db-accordion');
    }
  });

  const accordions = [];
  document.querySelectorAll('.db-accordion').forEach((box) => {
    const details = buildAccordion(box);
    if (details) accordions.push(details);
  });

  if (!accordions.length) return;

  // first accordion on the page starts open
  accordions[0].open = true;
  accordions[0].querySelector('.db-accordion-header').setAttribute('aria-expanded', 'true');

  accordions.forEach((details) => new Accordion(details));
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAccordions);
} else {
  initAccordions();
}

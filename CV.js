const header = document.querySelector("#siteHeader");
const navToggle = document.querySelector("#navToggle");
const navMenu = document.querySelector("#navMenu");
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll("main section[id]");
const contactForm = document.querySelector("#contactForm");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const progressBar = document.createElement("div");
progressBar.className = "scroll-progress";
progressBar.setAttribute("aria-hidden", "true");
document.body.prepend(progressBar);

function setHeaderState() {
    header?.classList.toggle("scrolled", window.scrollY > 20);
}

function updateScrollProgress() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
    progressBar.style.transform = `scaleX(${Math.min(Math.max(progress, 0), 1)})`;
}

function closeMobileMenu() {
    navMenu?.classList.remove("open");
    navToggle?.classList.remove("open");
    navToggle?.setAttribute("aria-expanded", "false");
}

function toggleMobileMenu() {
    const isOpen = navMenu?.classList.toggle("open");

    navToggle?.classList.toggle("open", Boolean(isOpen));
    navToggle?.setAttribute("aria-expanded", String(Boolean(isOpen)));
}

function updateActiveLink() {
    const currentSection = Array.from(sections).find((section) => {
        const top = section.offsetTop - 120;
        const bottom = top + section.offsetHeight;

        return window.scrollY >= top && window.scrollY < bottom;
    });

    if (!currentSection) {
        return;
    }

    navLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${currentSection.id}`;
        link.classList.toggle("active", isActive);
    });
}

navToggle?.addEventListener("click", toggleMobileMenu);

navLinks.forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
});

let scrollTicking = false;

window.addEventListener("scroll", () => {
    if (scrollTicking) {
        return;
    }

    scrollTicking = true;
    window.requestAnimationFrame(() => {
        setHeaderState();
        updateActiveLink();
        updateScrollProgress();
        scrollTicking = false;
    });
}, { passive: true });

window.addEventListener("resize", () => {
    if (window.innerWidth > 920) {
        closeMobileMenu();
    }
});

contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    contactForm.reset();
    alert("Thanks for your message. I will get back to you soon.");
});

const revealGroups = [
    [".hero-content", "from-left"],
    [".profile-card", "from-right"],
    [".section-heading", ""],
    [".project-card", ""],
    [".skill-group", ""],
    [".timeline-item", ""],
    [".impact-card", ""],
    [".contact-list", "from-left"],
    [".contact-form", "from-right"]
];

revealGroups.forEach(([selector, direction]) => {
    document.querySelectorAll(selector).forEach((element, index) => {
        element.classList.add("reveal");
        if (direction) {
            element.classList.add(direction);
        }
        element.style.setProperty("--reveal-delay", `${Math.min(index * 90, 270)}ms`);
    });
});

document.body.classList.add("is-ready");

if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px" });

    document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
} else {
    document.querySelectorAll(".reveal").forEach((element) => element.classList.add("visible"));
}

const interactiveCards = document.querySelectorAll(".project-card, .skill-group, .impact-card");

interactiveCards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
        const bounds = card.getBoundingClientRect();
        card.style.setProperty("--card-x", `${event.clientX - bounds.left}px`);
        card.style.setProperty("--card-y", `${event.clientY - bounds.top}px`);
    });
});

if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("pointermove", (event) => {
        document.documentElement.style.setProperty("--mouse-x", `${event.clientX}px`);
        document.documentElement.style.setProperty("--mouse-y", `${event.clientY}px`);
    }, { passive: true });
}

setHeaderState();
updateActiveLink();
updateScrollProgress();

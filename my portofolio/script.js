document.documentElement.classList.add("js");

const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-menu");
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll("header[id], section[id]");
const revealItems = document.querySelectorAll(".reveal");
const skillFills = document.querySelectorAll(".skill-fill");
const projectCards = document.querySelectorAll(".project-card");
const photoShell = document.getElementById("photo-shell");
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
        const isOpen = navMenu.classList.toggle("open");
        navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.forEach((link) => {
        link.addEventListener("click", () => {
            navMenu.classList.remove("open");
            navToggle.setAttribute("aria-expanded", "false");
        });
    });
}

if (!reduceMotion) {
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.18 });

    revealItems.forEach((item) => revealObserver.observe(item));

    const skillObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const fill = entry.target;
                fill.style.width = fill.dataset.width || "0%";
                skillObserver.unobserve(fill);
            }
        });
    }, { threshold: 0.45 });

    skillFills.forEach((fill) => skillObserver.observe(fill));
} else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    skillFills.forEach((fill) => {
        fill.style.width = fill.dataset.width || "0%";
    });
}

const setActiveLink = () => {
    let currentId = "home";

    sections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= 140 && rect.bottom >= 140) {
            currentId = section.id;
        }
    });

    navLinks.forEach((link) => {
        const isCurrent = link.getAttribute("href") === `#${currentId}`;
        link.classList.toggle("active", isCurrent);
    });
};

const updateProjectStack = () => {
    if (reduceMotion || window.innerWidth <= 820) {
        projectCards.forEach((card) => card.style.setProperty("--lift", "0"));
        return;
    }

    const triggerLine = window.innerHeight * 0.33;

    projectCards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const progress = Math.min(Math.max((triggerLine - rect.top) / 220, 0), 1);
        card.style.setProperty("--lift", progress.toFixed(3));
    });
};

if (photoShell && !reduceMotion) {
    photoShell.addEventListener("mousemove", (event) => {
        const rect = photoShell.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) - 0.5;
        const y = ((event.clientY - rect.top) / rect.height) - 0.5;
        photoShell.style.transform = `perspective(1200px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg)`;
    });

    photoShell.addEventListener("mouseleave", () => {
        photoShell.style.transform = "perspective(1200px) rotateX(0deg) rotateY(0deg)";
    });
}

const fieldRules = {
    name: {
        validate: (value) => value.trim().length >= 3,
        message: "Please enter at least 3 characters for your name."
    },
    email: {
        validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
        message: "Please enter a valid email address."
    },
    subject: {
        validate: (value) => value.trim().length >= 4,
        message: "Please enter a subject with at least 4 characters."
    },
    message: {
        validate: (value) => value.trim().length >= 15,
        message: "Please write a message with at least 15 characters."
    }
};

const showFieldState = (field, isValid, message = "") => {
    const wrapper = field.closest(".form-field");
    const errorNode = wrapper ? wrapper.querySelector(".field-error") : null;

    if (!wrapper || !errorNode) {
        return isValid;
    }

    wrapper.classList.toggle("is-invalid", !isValid);
    errorNode.textContent = isValid ? "" : message;
    field.setAttribute("aria-invalid", String(!isValid));
    return isValid;
};

const validateField = (field) => {
    const rule = fieldRules[field.name];

    if (!rule) {
        return true;
    }

    const isValid = rule.validate(field.value);
    return showFieldState(field, isValid, rule.message);
};

if (contactForm) {
    const fields = Array.from(contactForm.querySelectorAll("input, textarea"));

    fields.forEach((field) => {
        field.addEventListener("blur", () => validateField(field));
        field.addEventListener("input", () => {
            if (field.closest(".form-field")?.classList.contains("is-invalid")) {
                validateField(field);
            }
        });
    });

    contactForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const invalidField = fields.find((field) => !validateField(field));

        if (invalidField) {
            if (formStatus) {
                formStatus.textContent = "Please fix the highlighted fields before sending your message.";
                formStatus.classList.remove("is-success");
                formStatus.classList.add("is-error");
            }

            invalidField.focus();
            return;
        }

        if (formStatus) {
            formStatus.textContent = "Your message looks great and is ready to send.";
            formStatus.classList.remove("is-error");
            formStatus.classList.add("is-success");
        }

        contactForm.reset();
        fields.forEach((field) => showFieldState(field, true));
    });
}

window.addEventListener("scroll", () => {
    setActiveLink();
    updateProjectStack();
});

window.addEventListener("resize", updateProjectStack);

setActiveLink();
updateProjectStack();

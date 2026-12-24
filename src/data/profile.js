import aboutText from "./texts/about.md?raw";
import aboutShortText from "./texts/about-short.md?raw";

export const profile = {
    url: "https://henrikarba.eu",
    name: "Henri Karba",
    role: "Full-Stack Developer",
    tagline:
        "I build web apps end to end, with security in mind from the first line. Open to full-stack roles.",
    about: aboutText.trim(),
    aboutShort: aboutShortText.trim(),
    email: "henrikarba@gmail.com",
    socials: [
        {
            label: "LinkedIn",
            handle: "in/henrikarba",
            href: "https://www.linkedin.com/in/henrikarba/",
            icon: "fab fa-linkedin-in",
        },
        {
            label: "GitHub",
            handle: "@Henrikarba",
            href: "https://github.com/Henrikarba",
            icon: "fab fa-github",
        },
    ],
};

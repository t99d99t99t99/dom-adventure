const combiningMarks = ["\u0300", "\u0301", "\u0302", "\u0308", "\u0310", "\u0334", "\u0336", "\u0323", "\u0325"];

export function glitchText(value, maxMarks, density = 0.45) {
    return Array.from(value, character => {
        if (character === " " || character === "☐" || Math.random() > density) return character;
        const count = 1 + Math.floor(Math.random() * maxMarks);
        const marks = Array.from({ length: count }, () =>
            combiningMarks[Math.floor(Math.random() * combiningMarks.length)]);
        return character + marks.join("");
    }).join("");
}

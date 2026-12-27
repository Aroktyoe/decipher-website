import { TRIGRAM_LENGTH } from "./trigrams.js";

const find = id => document.getElementById(id);

/* Runs the callback once the browser has drawn the latest changes. */
const afterPaint = callback => requestAnimationFrame(() => setTimeout(callback));

/* Runs the given solver class whenever the page's Solve button is clicked. */
export function setupSolverPage(Solver) {
    const button = find("solve");
    const keyLenInput = find("key-length"); // only on the Vigenere page

    button.addEventListener("click", () => {
        const keyLen = Number(keyLenInput?.value);
        const solver = new Solver(find("ciphertext").value, keyLen);
        const letters = solver.ciphertext.length;

        let problem = "";
        if (letters < TRIGRAM_LENGTH) {
            problem = `Please enter at least ${TRIGRAM_LENGTH} letters of ciphertext.`;
        } else if (keyLenInput && !(Number.isInteger(keyLen) && keyLen >= 1 && keyLen <= letters)) {
            problem = `The key length must be a whole number from 1 to ${letters}.`;
        }

        find("message").textContent = problem;
        find("results").hidden = true;
        if (problem) return;

        button.disabled = true;
        button.textContent = "Solving...";

        // solve() blocks the page, so the button has to be drawn first
        afterPaint(() => {
            const { plaintext, key } = solver.solve();
            find("plaintext").value = plaintext.join("");
            find("key").value = key.join("");
            find("results").hidden = false;

            // clicks made during solve() arrive now, so ignore them before enabling the button
            afterPaint(() => {
                button.disabled = false;
                button.textContent = "Solve";
            });
        });
    });
}

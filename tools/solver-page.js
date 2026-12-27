import { TRIGRAM_LENGTH } from "./trigrams.js";

const find = id => document.getElementById(id);

/* Runs the given solver class whenever the page's Solve button is clicked. */
export function setupSolverPage(Solver) {
    const worker = new Worker(new URL("./solver-worker.js", import.meta.url), { type: "module" });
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
        worker.postMessage({ name: Solver.name, ciphertext: solver.ciphertext, keyLen });
    });

    const finish = () => {
        button.disabled = false;
        button.textContent = "Solve";
    };

    worker.onmessage = ({ data: { plaintext, key } }) => {
        find("plaintext").value = plaintext.join("");
        find("key").value = key.join("");
        find("results").hidden = false;
        finish();
    };

    worker.onerror = () => {
        find("message").textContent = "Something went wrong. Please refresh the page and try again.";
        finish();
    };
}

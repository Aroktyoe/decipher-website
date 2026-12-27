import * as solvers from "./solver.js";

/* Runs a solver away from the page, so the page doesn't freeze. */
onmessage = ({ data: { name, ciphertext, keyLen } }) => {
    postMessage(new solvers[name](ciphertext, keyLen).solve());
};

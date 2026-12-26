class GenericSolver {
    constructor(iterations, stable, ciphertext) {
        // the number of times to repeat the algorithm
        this.iterations = iterations;
        // the number of times for the key not to change
        this.stable = this.stable;

        this.ciphertext = this.ciphertext;
    }

    /* Scores a potential solution (the higher the better.) */
    fitness(text) {
        let total = 0;
        // adds the score for each sliding trigram defined in trigrams.js
        for (let i = 0; i < text.length - 2; i++) {
            total += trigrams[text.slice(i, i + 3).join("")];
        }
        return total;
    }

    /* Abstract: given a key, will give the plaintext. */
    decrypt(key, ciphertext) {
        throw new Error(`${this.constructor.name} must implement decrypt()`);
    }

    /* Continuously modifies the key until no better change can be made. */
    iteration() {
        let currentKey = randomKey();
        let stability = 0;

        while (stability != this.stable) {
            for (const key of this.modifyKey(currentKey)) {
                this.decrypt(key, this.ciphertext);
            }
        }
    }

    solve() {
        // these will track the best solution as a triple
        let bestPlaintext = null;
        let bestScore = 0;
        let bestKey = null;

        // runs the alg iteration times to avoid local maximums
        for (let _ = 0; _ < this.iterations; _++) {
            const [plaintext, score, key] = this.iteration();

            // we have found a new best, update cache
            if (score > bestScore) {
                bestPlaintext = plaintext;
                bestScore = score;
                bestKey = key;
            }
        }

        return {
            plaintext: bestPlaintext,
            score: bestScore,
            key: bestKey
        };
    }
}

class SubstitutionSolver extends GenericSolver {

}


class VigenereSolver extends GenericSolver {
    decrypt(key, ciphertext) {
        let plaintext = [];
        for (let i = 0; i < cipherLen; i++) {
            let newChar = (ciphertext[i].charCodeAt(0) - key[i % keyLen].charCodeAt(0) + 26) % 26;
            plaintext.push(alpha[newChar]);
        }
        return plaintext;
    }


}

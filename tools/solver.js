import { trigrams } from "./trigrams.js";

class GenericSolver {
    static TRIGRAM_LENGTH = 3;

    constructor(iterations, stable, ciphertext) {
        if (new.target === GenericSolver) {
            throw new TypeError("GenericSolver is abstract.");
        }

        // the number of times to repeat the algorithm
        this.iterations = iterations;
        // the number of times for the key not to change
        this.stable = stable;

        this.ciphertext = ciphertext;
    }

    /* ABSTRACT METHODS */

    /* Abstract: given a key, will give the plaintext. */
    decrypt(key) {
        throw new Error(`${this.constructor.name} must implement decrypt()`);
    }

    /* This is the starting point that we improve from. */
    randomKey() {
        throw new Error(`${this.constructor.name} must implement randomKey()`);
    }

    /* Returns a list of changed keys, of which we will pick the best. */
    modifyKey(key) {
        throw new Error(`${this.constructor.name} must implement modifyKey()`);
    }



    /* DEFAULT IMPLEMENTATIONS */

    /* Scores a potential solution (the higher the better.) */
    fitness(text) {
        let total = 0;
        // adds the score for each sliding trigram defined in trigrams.js
        for (let i = 0; i <= text.length - GenericSolver.TRIGRAM_LENGTH; ++i) {
            total += trigrams[text.slice(i, i + GenericSolver.TRIGRAM_LENGTH).join("")];
        }
        return total;
    }

    /* Continuously modifies the key until no better change can be made. */
    iteration() {
        let stability = 0;

        let bestKey = this.randomKey();
        let bestPlaintext = this.decrypt(bestKey);
        let bestScore = this.fitness(bestPlaintext);

        while (stability < this.stable) {
            const previousScore = bestScore;

            // attempts to modify the key and pick the best one
            for (const key of this.modifyKey(bestKey)) {
                let plaintext = this.decrypt(key);
                let score = this.fitness(plaintext);

                // a better change has been found!
                if (score > bestScore) {
                    bestPlaintext = plaintext;
                    bestScore = score;
                    bestKey = key;
                }
            }

            // checks if we have modified the key (via score)
            if (bestScore > previousScore) {
                stability = 0;
            } else {
                ++stability;
                
            }

        }

        return [bestPlaintext, bestScore, bestKey];
    }

    /* This will return the best answer after n iterations. */
    solve() {
        // these will track the best solution as a triple
        let bestPlaintext = null;
        let bestScore = 0;
        let bestKey = null;

        // runs the alg iteration times to avoid local maximums
        for (let _ = 0; _ < this.iterations; ++_) {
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
        for (let i = 0; i < cipherLen; ++i) {
            let newChar = (ciphertext[i].charCodeAt(0) - key[i % keyLen].charCodeAt(0) + 26) % 26;
            plaintext.push(alpha[newChar]);
        }
        return plaintext;
    }


}

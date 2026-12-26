import { trigrams } from "./trigrams.js";

class GenericSolver {
    static TRIGRAM_LENGTH = 3;
    static ALPHABET = Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ");

    constructor(iterations, patience, ciphertext) {
        if (new.target === GenericSolver) {
            throw new TypeError("GenericSolver is abstract.");
        }

        // the number of times to repeat the algorithm
        this.iterations = iterations;
        // stop after this many consecutive passes with no improvement
        this.patience = patience;

        this.ciphertext = this.cleanCiphertext(ciphertext);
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
    mutateKey(key) {
        throw new Error(`${this.constructor.name} must implement mutateKey()`);
    }

    /* DEFAULT IMPLEMENTATIONS */

    /* Uppercases the text and removes non-alphabetic characters. */
    cleanCiphertext(text) {
        return text.toUpperCase().replace(/[^A-Z]/g, "");
    }

    /* Scores a potential solution (the higher the better.) */
    fitness(text) {
        let total = 0;
        // adds the score for each sliding trigram defined in trigrams.js
        for (let i = 0; i <= text.length - GenericSolver.TRIGRAM_LENGTH; ++i) {
            total += trigrams[text.slice(i, i + GenericSolver.TRIGRAM_LENGTH).join("")] ?? 0;
        }
        return total;
    }

    /* Continuously modifies the key until no better change can be made. */
    iteration() {
        let stability = 0;

        let bestKey = this.randomKey();
        let bestPlaintext = this.decrypt(bestKey);
        let bestScore = this.fitness(bestPlaintext);

        while (stability < this.patience) {
            const previousScore = bestScore;

            // attempts to modify the key and pick the best one
            for (const key of this.mutateKey(bestKey)) {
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
    randomKey() {

    }

    mutateKey(key) {
        
    }

    decrypt(key) {

    }
}


class VigenereSolver extends GenericSolver {
    constructor(iterations, patience, ciphertext, keyLen) {
        super(iterations, patience, ciphertext);
        this.keyLen = keyLen;
    }

    randomKey() {
        return Array.from({ length: this.keyLen }, () =>
            GenericSolver.ALPHABET[Math.floor(Math.random() * GenericSolver.ALPHABET.length)]
        );
    }

    mutateKey(key) {
        // we will try using all 26 characters at this index
        let index = Math.floor(Math.random() * this.keyLen);
        let keys = [];

        for (let c = 0; c < GenericSolver.ALPHABET.length; ++c) {
            let keyCopy = [...key];
            keyCopy[index] = GenericSolver.ALPHABET[c];
            keys.push(keyCopy);
        }

        return keys;
    }

    decrypt(key) {
        let plaintext = [];
        for (let i = 0; i < this.ciphertext.length; ++i) {
            // subtracts key char from ciphertext char and wraps around
            let newChar = (this.ciphertext[i].charCodeAt()
                - key[i % key.length].charCodeAt()
                + GenericSolver.ALPHABET.length
                ) % GenericSolver.ALPHABET.length;
            plaintext.push(GenericSolver.ALPHABET[newChar]);
        }
        return plaintext;
    }
}


class HillSolver extends GenericSolver {
    randomKey() {
        return Array.from({length: 4}, () => Math.floor(Math.random() * GenericSolver.ALPHABET.length));
    }

    mutateKey(key) {

    }

    decrypt(key) {
        const ans = [];
        for (let i = 0; i < this.ciphertext.length; i += 2) {
            const x = this.ciphertext[i].charCodeAt();
            const y = this.ciphertext[i + 1].charCodeAt();
            for (let j = 0; j < 2; j++) {
                ans.push(GenericSolver.ALPHABET[(key[2 * j] * x + key[2 * j + 1] * y) % GenericSolver.ALPHABET.length]);
            }
        }
        return ans;
    }
}

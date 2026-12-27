import { TRIGRAM_LENGTH, TRIGRAM_SCORES } from "./trigrams.js";

const ALPHABET = Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ");

class GenericSolver {
    constructor(ciphertext, patience, iterations) {
        if (new.target === GenericSolver) {
            throw new TypeError("GenericSolver is abstract.");
        }
        
        this.ciphertext = this.cleanCiphertext(ciphertext);

        // stop after this many consecutive passes with no improvement
        this.patience = patience;
        // the number of times to repeat the algorithm
        this.iterations = iterations;
    }

    /* ABSTRACT METHODS */

    /* Abstract: Given a key, will give the plaintext. */
    decrypt(key) {
        throw new Error(`${this.constructor.name} must implement decrypt()`);
    }

    /* Abstract: This is the starting point that we improve from. */
    randomKey() {
        throw new Error(`${this.constructor.name} must implement randomKey()`);
    }

    /* Abstract: Returns a list of changed keys, of which we will pick the best. */
    mutateKey(key) {
        throw new Error(`${this.constructor.name} must implement mutateKey()`);
    }

    /* DEFAULT IMPLEMENTATIONS */

    // Helpers

    /* Converts 0..25 -> A..Z */
    toAlphabet(num) {
        return ALPHABET[num];
    }

    /* Converts A..Z -> 0..25 */
    fromAlphabet(char) {
        return char.charCodeAt() - "A".charCodeAt();
    }

    /* Uppercases the text and removes non-alphabetic characters. */
    cleanCiphertext(text) {
        return text.toUpperCase().replace(/[^A-Z]/g, "");
    }

    // Main Functions

    /* Scores a potential solution (the higher the better.) */
    fitness(text) {
        if (text.length < TRIGRAM_LENGTH) return 0;

        let total = 0;
        // the first two letters, as a base 26 number
        let index = this.fromAlphabet(text[0]) * 26 + this.fromAlphabet(text[1]);

        // adds the log count of each sliding trigram
        for (let i = 2; i < text.length; ++i) {
            // drops the oldest letter, then adds the next one
            index = (index % (ALPHABET.length * ALPHABET.length))
                    * ALPHABET.length + this.fromAlphabet(text[i]);
            total += TRIGRAM_SCORES[index];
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
        let bestScore = -Infinity;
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


export class SubstitutionSolver extends GenericSolver {
    constructor(ciphertext) {
        super(ciphertext, 25, 25)
    }

    randomKey() {
        const key = [...ALPHABET];
        for (let i = ALPHABET.length - 1; i > 0; --i) {
            const j = Math.floor(Math.random() * (i + 1));
            [key[i], key[j]] = [key[j], key[i]];
        }
        return key;
    }

    mutateKey(key) {
        const index = Math.floor(Math.random() * key.length);
        const keys = [];

        for (let j = 0; j < ALPHABET.length; ++j) {
            const keyCopy = [...key];
            [keyCopy[index], keyCopy[j]] = [keyCopy[j], keyCopy[index]];
            keys.push(keyCopy);
        }

        return keys;
    }

    decrypt(key) {
        const plaintext = [];
        for (let i = 0; i < this.ciphertext.length; ++i) {
            plaintext.push(key[this.fromAlphabet(this.ciphertext[i])]);
        }
        return plaintext;
    }
}


export class VigenereSolver extends GenericSolver {
    constructor(ciphertext, keyLen) {
        super(ciphertext, 50, 10);
        this.keyLen = keyLen;
    }

    randomKey() {
        return Array.from({ length: this.keyLen }, () =>
            this.toAlphabet(Math.floor(Math.random() * ALPHABET.length))
        );
    }

    mutateKey(key) {
        // we will try using all 26 characters at this index
        const index = Math.floor(Math.random() * key.length);
        const keys = [];

        for (let c = 0; c < ALPHABET.length; ++c) {
            const keyCopy = [...key];
            keyCopy[index] = this.toAlphabet(c);
            keys.push(keyCopy);
        }

        return keys;
    }

    decrypt(key) {
        const plaintext = [];
        for (let i = 0; i < this.ciphertext.length; ++i) {
            // subtracts key char from ciphertext char and wraps around
            let newChar = (this.fromAlphabet(this.ciphertext[i])
                - this.fromAlphabet(key[i % key.length])
                + ALPHABET.length) % ALPHABET.length;
            plaintext.push(this.toAlphabet(newChar));
        }
        return plaintext;
    }
}


class HillSolver extends GenericSolver {
    randomKey() {
        return Array.from({length: 4}, () => Math.floor(Math.random() * ALPHABET.length));
    }

    mutateKey(key) {

    }

    decrypt(key) {
        const ans = [];
        for (let i = 0; i < this.ciphertext.length; i += 2) {
            const x = this.fromAlphabet(this.ciphertext[i]);
            const y = this.fromAlphabet(this.ciphertext[i + 1]);
            for (let j = 0; j < 2; j++) {
                ans.push(this.toAlphabet((key[2 * j] * x + key[2 * j + 1] * y) % ALPHABET.length));
            }
        }
        return ans;
    }
}

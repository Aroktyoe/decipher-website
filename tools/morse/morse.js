const morse = { 
  toPlaintext: {
    ".-": "A", "-...": "B", "-.-.": "C", 
    "-..": "D", ".": "E", "..-.": "F", 
    "--.": "G", "....": "H", "..": "I", 
    ".---": "J", "-.-": "K", ".-..": "L", 
    "--": "M", "-.": "N", "---": "O", 
    ".--.": "P", "--.-": "Q", ".-.": "R", 
    "...": "S", "-": "T", "..-": "U", 
    "...-": "V", ".--": "W", "-..-": "X", 
    "-.--": "Y", "--..": "Z", "-----": "0",
    ".----": "1", "..---": "2", "...--": "3",
    "....-": "4", ".....": "5", "-....": "6",
    "--...": "7", "---..": "8", "----.": "9",
    "--..--": ",", ".-.-.-": ".", "..--..": "?",
    "-....-": "-", "-.--.": "(", '-.--.-': ")",
    ".----.": "'", "-..-.": "/", "/": " "
  },
  toCipher: { 
    "A": ".-", "B": "-...", "C": "-.-.", 
    "D": "-..", "E": ".", "F": "..-.", 
    "G": "--.", "H": "....", "I": "..", 
    "J": ".---", "K": "-.-", "L": ".-..", 
    "M": "--", "N": "-.", "O": "---", 
    "P": ".--.", "Q": "--.-", "R": ".-.", 
    "S": "...", "T": "-", "U": "..-", 
    "V": "...-", "W": ".--", "X": "-..-", 
    "Y": "-.--", "Z": "--..", "0": "-----",
    "1": ".----", "2": "..---", "3": "...--",
    "4": "....-", "5": ".....", "6": "-....",
    "7": "--...", "8": "---..", "9": "----.",
    "," :"--..--", ".": ".-.-.-", "?": "..--..",
    "-" :"-....-", "(": "-.--.", ")": '-.--.-',
    "'": ".----.", "/": "-..-.", " ": "/"
  }
}

const ciphertext = document.getElementById("ciphertext");
const plaintext = document.getElementById("plaintext");
const copy = document.getElementById("copy");
let result = plaintext; // whichever box was converted last

/* Swaps each symbol using the table, leaving any it doesn't know as they are. */
function convert(text, table, splitter, joiner) {
  return text.split("\n").map(line =>
    line.split(splitter).map(v => Object.hasOwn(table, v) ? table[v] : v).join(joiner)
  ).join("\n");
}

ciphertext.addEventListener("input", () => {
  plaintext.value = convert(ciphertext.value, morse.toPlaintext, " ", "");
  result = plaintext;
});

plaintext.addEventListener("input", () => {
  ciphertext.value = convert(plaintext.value.toUpperCase(), morse.toCipher, "", " ");
  result = ciphertext;
});

copy.addEventListener("click", async () => {
  await navigator.clipboard.writeText(result.value);
  copy.textContent = "Copied!";
  setTimeout(() => copy.textContent = "Copy Result", 1500);
});

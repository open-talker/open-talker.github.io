// Tests the short code that carries tablet test results, because a misread code could send us down the wrong path.
import test from "node:test";
import assert from "node:assert/strict";
import { FIELDS, MODELS, decode, describe, encode } from "../device-test/result-code.js";

const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const pick = (biggest) => Math.floor(Math.random() * (biggest + 1));
const biggest = ({ bits, means }) => (means ? means.length : 1 << bits) - 1;
const randomResult = () => Object.fromEntries(FIELDS.map((field) => [field.name, pick(biggest(field))]));
const only = (values) => Object.fromEntries(FIELDS.map(({ name }) => [name, values[name]]));

test("every result survives the trip into a code and back", () => {
  for (const values of [
    Object.fromEntries(FIELDS.map(({ name }) => [name, 0])),
    Object.fromEntries(FIELDS.map((field) => [field.name, biggest(field)])),
    ...Array.from({ length: 2000 }, randomResult),
  ]) {
    const code = encode(values);
    assert.match(code, /^[0-9A-HJKMNP-TV-Z]{4}(-[0-9A-HJKMNP-TV-Z]{4}){2}$/);
    assert.deepEqual(only(decode(code)), values);
  }
});

test("reads codes typed in lower case, with spaces, or with O for 0 and I or L for 1", () => {
  const code = encode({ place: 1, model: 1, android: 11 });
  assert.ok(/[01]/.test(code));
  const sloppy = ` ${code.toLowerCase().replaceAll("-", " ").replaceAll("0", "o").replaceAll("1", "l")} `;
  assert.deepEqual(decode(sloppy), decode(code));
});

test("catches every single wrong character and every pair typed in the wrong order", () => {
  for (let round = 0; round < 60; round++) {
    const code = encode(randomResult()).replaceAll("-", "");
    for (let i = 0; i < code.length; i++) {
      for (const letter of ALPHABET) {
        if (letter !== code[i]) assert.throws(() => decode(code.slice(0, i) + letter + code.slice(i + 1)), /typing mistake|different version/);
      }
      if (i && code[i] !== code[i - 1]) {
        assert.throws(() => decode(code.slice(0, i - 1) + code[i] + code[i - 1] + code.slice(i + 1)), /typing mistake|different version/);
      }
    }
  }
});

test("explains bad codes in plain words", () => {
  assert.throws(() => decode("ABC"), /This one has 3/);
  assert.throws(() => decode("UUUU-UUUU-UUUU"), /never contain "U"/);
});

test("refuses a value that doesn't fit, instead of sending a wrong result", () => {
  assert.throws(() => encode({ speed: 16 }), RangeError);
  assert.throws(() => encode({ android: -1 }), RangeError);
  assert.throws(() => encode({ android: undefined, chromium: 1.5 }), RangeError);
});

test("every value has words to describe it, and fits in its bits", () => {
  for (const field of FIELDS) {
    if (field.means) assert.ok(field.means.length <= 1 << field.bits, field.name);
    for (let value = 0; value <= biggest(field); value++) {
      const { text } = describe({ [field.name]: value }).find(({ name }) => name === field.name);
      assert.ok(text && !/undefined|NaN/.test(text), `${field.name} ${value}: ${text}`);
    }
  }
});

test("recognizes Amazon's tablet model codes", () => {
  const find = (code) => MODELS.find(({ codes }) => codes?.test(code)).name;
  assert.equal(find("KFTUWI"), "Fire HD 10 (2023, 13th generation)");
  assert.equal(find("KFSNWI"), "Fire Max 11 (2023, 13th generation)");
  assert.equal(find("KFTRPWI"), "Fire HD 10 (2021, 11th generation)");
  for (const code of ["KFRAWI", "KFRAPWI", "KFRASWI"]) assert.equal(find(code), "Fire HD 8 (2022 or 2024)");
  assert.equal(find("KFQUWI"), "another Fire tablet");
  assert.equal(find("Pixel 9"), "another Android device");
});

test("the results fill the code exactly, with nothing spilling over", () => {
  assert.equal(FIELDS.reduce((total, { bits }) => total + bits, 0), 51);
});

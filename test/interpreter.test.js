import assert from "node:assert/strict";
import test from "node:test";

import { createInterpreter } from "../src/interpreter.js";
import { formatValue } from "../src/print.js";

test("evaluates arithmetic expressions", () => {
  const interpreter = createInterpreter();
  assert.equal(interpreter.evaluate("(+ 1 2 3 4)"), 10);
  assert.equal(interpreter.evaluate("(- 10 3 2)"), 5);
  assert.equal(interpreter.evaluate("(* 2 3 4)"), 24);
});

test("supports quoting and list operations", () => {
  const interpreter = createInterpreter();
  assert.equal(formatValue(interpreter.evaluate("'(1 2 3)")), "(1 2 3)");
  assert.equal(interpreter.evaluate("(car '(hello world))").name, "hello");
  assert.equal(formatValue(interpreter.evaluate("(cdr '(hello world))")), "(world)");
});

test("creates lexical closures", () => {
  const interpreter = createInterpreter();
  const source = `
    (begin
      (define make-adder
        (lambda (n)
          (lambda (x)
            (+ x n))))
      (define add5 (make-adder 5))
      (add5 7))
  `;

  assert.equal(interpreter.evaluate(source), 12);
});

test("supports define sugar for named functions and recursion", () => {
  const interpreter = createInterpreter();
  const source = `
    (begin
      (define (fact n)
        (if (= n 0)
            1
            (* n (fact (- n 1)))))
      (fact 6))
  `;

  assert.equal(interpreter.evaluate(source), 720);
});

test("supports mutation with set!", () => {
  const interpreter = createInterpreter();
  const source = `
    (begin
      (define counter 1)
      (set! counter (+ counter 9))
      counter)
  `;

  assert.equal(interpreter.evaluate(source), 10);
});

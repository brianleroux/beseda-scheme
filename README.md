# Beseda Scheme

`beseda-scheme` is a tiny Scheme-flavored Lisp we can evolve together in Node.js.
The goal is not to be complete yet. The goal is to have a clean bootstrap that is easy to read, easy to break, and easy to improve.

## What works today

- numbers, booleans, strings, symbols, and lists
- comments with `;`
- quoting with `'`
- special forms: `quote`, `if`, `define`, `lambda`, `begin`, `set!`
- built-ins: arithmetic, comparisons, `list`, `car`, `cdr`, `cons`, `append`, predicates, and `display`
- lexical scope and closures
- file execution and a small REPL

## Project layout

- `src/tokenize.js`: turns source text into tokens
- `src/parse.js`: turns tokens into an AST
- `src/evaluate.js`: evaluates AST nodes in an environment
- `src/runtime.js`: builds the global environment with built-ins
- `src/print.js`: prints runtime values back as Scheme-ish text
- `src/cli.js`: REPL and file runner

## Try it

```bash
cd /Users/brian.leroux/Desktop/beseda-scheme
npm test
npm run example
npm run repl
```

Inside the REPL:

```scheme
(define (square x) (* x x))
(square 12)

(define make-adder
  (lambda (n)
    (lambda (x) (+ x n))))

((make-adder 8) 5)
'(scheme is alive)
```

## How the interpreter is bootstrapped

1. Tokenize the text stream.
2. Parse tokens into nested arrays and symbols.
3. Evaluate those nodes against an environment chain.
4. Print the resulting value back in Scheme notation.

That loop is the whole interpreter. Once we trust it, we can start adding macros, a proper standard library, tail-call optimization, better errors, dotted pairs, and eventually a compiler or bytecode layer.

## Good next hacks

- add `cond`, `let`, and `define-macro`
- improve error messages with line and column info
- support dotted parameter lists and variadic functions
- add a small prelude written in Beseda Scheme itself
- experiment with compiling AST nodes to JavaScript functions

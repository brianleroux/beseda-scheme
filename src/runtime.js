import { isSymbol } from "./ast.js";
import { Environment } from "./environment.js";
import { formatValue } from "./print.js";

function builtin(name, fn) {
  fn.builtinName = name;
  return fn;
}

function assertArgumentCount(name, args, minimum, maximum = minimum) {
  if (args.length < minimum || args.length > maximum) {
    const range = minimum === maximum ? `${minimum}` : `${minimum}-${maximum}`;
    throw new RangeError(`${name} expected ${range} arguments, received ${args.length}`);
  }
}

function assertList(name, value) {
  if (!Array.isArray(value)) {
    throw new TypeError(`${name} expected a list, received ${formatValue(value)}`);
  }
}

function assertNumber(name, value) {
  if (typeof value !== "number") {
    throw new TypeError(`${name} expected a number, received ${formatValue(value)}`);
  }
}

function ensureNumbers(name, values) {
  values.forEach((value) => assertNumber(name, value));
}

function compareChain(name, args, predicate) {
  ensureNumbers(name, args);

  if (args.length < 2) {
    throw new RangeError(`${name} expected at least 2 arguments, received ${args.length}`);
  }

  for (let index = 0; index < args.length - 1; index += 1) {
    if (!predicate(args[index], args[index + 1])) {
      return false;
    }
  }

  return true;
}

function deepEqual(left, right) {
  if (isSymbol(left) && isSymbol(right)) {
    return left.name === right.name;
  }

  if (Array.isArray(left) && Array.isArray(right)) {
    if (left.length !== right.length) {
      return false;
    }

    for (let index = 0; index < left.length; index += 1) {
      if (!deepEqual(left[index], right[index])) {
        return false;
      }
    }

    return true;
  }

  return Object.is(left, right);
}

export function createGlobalEnvironment() {
  const env = new Environment();

  const bindings = {
    "+": builtin("+", (...args) => {
      ensureNumbers("+", args);
      return args.reduce((sum, value) => sum + value, 0);
    }),
    "-": builtin("-", (...args) => {
      ensureNumbers("-", args);
      assertArgumentCount("-", args, 1, Number.MAX_SAFE_INTEGER);

      if (args.length === 1) {
        return -args[0];
      }

      return args.slice(1).reduce((total, value) => total - value, args[0]);
    }),
    "*": builtin("*", (...args) => {
      ensureNumbers("*", args);
      return args.reduce((product, value) => product * value, 1);
    }),
    "/": builtin("/", (...args) => {
      ensureNumbers("/", args);
      assertArgumentCount("/", args, 1, Number.MAX_SAFE_INTEGER);

      if (args.length === 1) {
        return 1 / args[0];
      }

      return args.slice(1).reduce((total, value) => total / value, args[0]);
    }),
    "=": builtin("=", (...args) => compareChain("=", args, (left, right) => left === right)),
    "<": builtin("<", (...args) => compareChain("<", args, (left, right) => left < right)),
    ">": builtin(">", (...args) => compareChain(">", args, (left, right) => left > right)),
    "<=": builtin("<=", (...args) => compareChain("<=", args, (left, right) => left <= right)),
    ">=": builtin(">=", (...args) => compareChain(">=", args, (left, right) => left >= right)),
    list: builtin("list", (...args) => args),
    car: builtin("car", (...args) => {
      assertArgumentCount("car", args, 1);
      const [value] = args;
      assertList("car", value);

      if (value.length === 0) {
        throw new RangeError("car expected a non-empty list");
      }

      return value[0];
    }),
    cdr: builtin("cdr", (...args) => {
      assertArgumentCount("cdr", args, 1);
      const [value] = args;
      assertList("cdr", value);

      if (value.length === 0) {
        throw new RangeError("cdr expected a non-empty list");
      }

      return value.slice(1);
    }),
    cons: builtin("cons", (...args) => {
      assertArgumentCount("cons", args, 2);
      const [head, tail] = args;
      assertList("cons", tail);
      return [head, ...tail];
    }),
    append: builtin("append", (...lists) => {
      lists.forEach((list) => assertList("append", list));
      return lists.flat();
    }),
    length: builtin("length", (...args) => {
      assertArgumentCount("length", args, 1);
      const [value] = args;
      assertList("length", value);
      return value.length;
    }),
    "null?": builtin("null?", (...args) => {
      assertArgumentCount("null?", args, 1);
      const [value] = args;
      return Array.isArray(value) && value.length === 0;
    }),
    "list?": builtin("list?", (...args) => {
      assertArgumentCount("list?", args, 1);
      const [value] = args;
      return Array.isArray(value);
    }),
    "symbol?": builtin("symbol?", (...args) => {
      assertArgumentCount("symbol?", args, 1);
      const [value] = args;
      return isSymbol(value);
    }),
    "number?": builtin("number?", (...args) => {
      assertArgumentCount("number?", args, 1);
      const [value] = args;
      return typeof value === "number";
    }),
    "boolean?": builtin("boolean?", (...args) => {
      assertArgumentCount("boolean?", args, 1);
      const [value] = args;
      return typeof value === "boolean";
    }),
    "string?": builtin("string?", (...args) => {
      assertArgumentCount("string?", args, 1);
      const [value] = args;
      return typeof value === "string";
    }),
    "procedure?": builtin("procedure?", (...args) => {
      assertArgumentCount("procedure?", args, 1);
      const [value] = args;
      return (typeof value === "function" && Boolean(value.builtinName)) || value?.kind === "closure";
    }),
    "equal?": builtin("equal?", (...args) => {
      assertArgumentCount("equal?", args, 2);
      const [left, right] = args;
      return deepEqual(left, right);
    }),
    not: builtin("not", (...args) => {
      assertArgumentCount("not", args, 1);
      const [value] = args;
      return value === false;
    }),
    display: builtin("display", (...values) => {
      console.log(values.map((value) => formatValue(value)).join(" "));
      return [];
    }),
    newline: builtin("newline", () => {
      console.log("");
      return [];
    }),
  };

  for (const [name, value] of Object.entries(bindings)) {
    env.define(name, value);
  }

  return env;
}

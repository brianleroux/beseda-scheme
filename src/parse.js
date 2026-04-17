import { sym } from "./ast.js";
import { tokenize } from "./tokenize.js";

const NUMBER_PATTERN = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?$/i;

function parseAtom(token) {
  if (token.type === "string") {
    return token.value;
  }

  if (token.type !== "atom") {
    throw new SyntaxError(`Unexpected token type: ${token.type}`);
  }

  if (token.value === "#t") {
    return true;
  }

  if (token.value === "#f") {
    return false;
  }

  if (NUMBER_PATTERN.test(token.value)) {
    return Number(token.value);
  }

  return sym(token.value);
}

function readExpression(tokens, state) {
  const token = tokens[state.index];

  if (!token) {
    throw new SyntaxError("Unexpected end of input");
  }

  state.index += 1;

  if (token.type === "quote") {
    return [sym("quote"), readExpression(tokens, state)];
  }

  if (token.type === "paren" && token.value === "(") {
    const list = [];

    while (state.index < tokens.length) {
      const next = tokens[state.index];

      if (next.type === "paren" && next.value === ")") {
        state.index += 1;
        return list;
      }

      list.push(readExpression(tokens, state));
    }

    throw new SyntaxError("Unexpected end of input while reading list");
  }

  if (token.type === "paren" && token.value === ")") {
    throw new SyntaxError("Unexpected )");
  }

  return parseAtom(token);
}

export function parseProgram(source) {
  const tokens = tokenize(source);
  const state = { index: 0 };
  const program = [];

  while (state.index < tokens.length) {
    program.push(readExpression(tokens, state));
  }

  return program;
}

export function parse(source) {
  const program = parseProgram(source);

  if (program.length !== 1) {
    throw new SyntaxError(`Expected 1 expression, received ${program.length}`);
  }

  return program[0];
}

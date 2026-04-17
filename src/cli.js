#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

import { createInterpreter } from "./interpreter.js";
import { parseProgram } from "./parse.js";
import { formatValue } from "./print.js";

function isRecoverableParseError(error) {
  return (
    error instanceof SyntaxError &&
    (
      error.message.startsWith("Unexpected end of input") ||
      error.message === "Unterminated string literal"
    )
  );
}

function printResult(result) {
  if (result !== undefined) {
    console.log(formatValue(result));
  }
}

async function runFile(filename) {
  const source = await readFile(filename, "utf8");
  const interpreter = createInterpreter();
  const result = interpreter.evaluate(source);
  printResult(result);
}

async function runInline(source) {
  const interpreter = createInterpreter();
  const result = interpreter.evaluate(source);
  printResult(result);
}

async function runRepl() {
  const interpreter = createInterpreter();
  const rl = readline.createInterface({ input, output });
  let buffer = "";

  console.log("Beseda Scheme REPL");
  console.log("Press Ctrl+D to exit.");

  while (true) {
    const prompt = buffer ? "... " : "beseda> ";
    const line = await rl.question(prompt).catch(() => null);

    if (line === null) {
      console.log("");
      break;
    }

    const nextBuffer = buffer ? `${buffer}\n${line}` : line;

    try {
      const program = parseProgram(nextBuffer);

      if (program.length === 0) {
        buffer = "";
        continue;
      }

      const result = interpreter.evaluate(nextBuffer);
      printResult(result);
      buffer = "";
    } catch (error) {
      if (isRecoverableParseError(error)) {
        buffer = nextBuffer;
        continue;
      }

      console.error(error.message);
      buffer = "";
    }
  }

  rl.close();
}

const [firstArg, secondArg] = process.argv.slice(2);

if (firstArg === "-e") {
  await runInline(secondArg ?? "");
} else if (firstArg) {
  await runFile(firstArg);
} else {
  await runRepl();
}

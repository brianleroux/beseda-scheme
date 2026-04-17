import { evaluateProgram } from "./evaluate.js";
import { parseProgram } from "./parse.js";
import { createGlobalEnvironment } from "./runtime.js";

export function createInterpreter(env = createGlobalEnvironment()) {
  return {
    env,
    evaluate(source) {
      const program = parseProgram(source);
      return evaluateProgram(program, env);
    },
  };
}

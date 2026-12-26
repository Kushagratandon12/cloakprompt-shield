export {
  detectSensitiveEntities,
  listBuiltinRules,
  compileCustomRule,
  type DetectionOptions,
} from "./detector";
export { BUILTIN_RULES } from "./patterns";
export { validateUserRegex, compileRule, findMatches } from "./safe-regex";
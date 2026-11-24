// Le projet est en ESM : Jest se lance avec `node --experimental-vm-modules` (voir le script "test").
export default {
  testEnvironment: "node",
  // Les tests de connexion calculent de vraies empreintes scrypt, volontairement lentes : le délai par défaut (5 s) est trop court sur une machine chargée.
  testTimeout: 20000,
  roots: ["<rootDir>/src"],
  testMatch: ["**/__tests__/**/*.test.ts"],
  setupFiles: ["<rootDir>/src/test-utils/env.ts"],
  extensionsToTreatAsEsm: [".ts"],
  transform: {
    "^.+\\.ts$": ["@swc/jest", { jsc: { parser: { syntax: "typescript" }, target: "es2022" }, module: { type: "es6" } }],
  },
  // Les imports se terminent par ".js" (exigé par Node en ESM) alors que les sources sont en ".ts".
  moduleNameMapper: { "^(\\.{1,2}/.*)\\.js$": "$1" },
};

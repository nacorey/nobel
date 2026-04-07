import type { Config } from "jest";

const config: Config = {
  projects: [
    {
      displayName: "unit",
      preset: "ts-jest",
      testEnvironment: "node",
      roots: ["<rootDir>/src/lib"],
      moduleNameMapper: {
        "^@/(.*)$": "<rootDir>/src/$1",
      },
    },
    {
      displayName: "component",
      testEnvironment: "jest-environment-jsdom",
      roots: ["<rootDir>/src/components", "<rootDir>/src/features"],
      moduleNameMapper: {
        "^@/(.*)$": "<rootDir>/src/$1",
      },
      transform: {
        "^.+\\.tsx?$": [
          "ts-jest",
          { tsconfig: { jsx: "react-jsx" } },
        ],
      },
    },
  ],
  collectCoverageFrom: [
    "src/lib/tax-engine/**/*.ts",
    "src/components/ui/**/*.tsx",
    "src/features/**/*.tsx",
    "!src/**/*.d.ts",
    "!src/**/index.ts",
  ],
};

export default config;

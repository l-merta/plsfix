import next from "eslint-config-next/core-web-vitals";

const config = [
  { ignores: ["legacy/**", ".next/**", "node_modules/**"] },
  ...next,
];

export default config;

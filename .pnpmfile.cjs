// The project is on TypeScript 7.1. The lint tools read code through an interface that
// TypeScript 7 no longer has, so they, and only they, carry version 6 of their own.
// Delete this file when typescript-eslint accepts TypeScript 7.
const LINT_TOOLS = /^(@typescript-eslint\/.+|typescript-eslint|ts-api-utils|eslint-config-next)$/;

module.exports = {
  hooks: {
    readPackage(pkg) {
      if (LINT_TOOLS.test(pkg.name) && pkg.peerDependencies?.typescript) {
        delete pkg.peerDependencies.typescript;
        delete pkg.peerDependenciesMeta?.typescript;
        pkg.dependencies = { ...pkg.dependencies, typescript: "6.0.3" };
      }
      return pkg;
    },
  },
};

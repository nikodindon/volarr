import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function isConventional(message: string): boolean {
  return /^(build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test)(\([\w./-]+\))?!?: \S.*$/u.test(
    message.split(/\r?\n/u, 1)[0] ?? "",
  );
}

const [, script, messageFile] = process.argv;
if (script && import.meta.url === pathToFileURL(script).href) {
  if (!messageFile || !isConventional(readFileSync(messageFile, "utf8"))) {
    console.error(
      "Format attendu : type(scope): description (Conventional Commits)",
    );
    process.exitCode = 1;
  }
}

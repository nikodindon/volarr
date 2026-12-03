import { copyFile, chmod, mkdir, stat } from "node:fs/promises";
import { constants } from "node:fs";

const git = await stat(".git").catch((error) => {
  if (error.code !== "ENOENT") throw error;
});

if (git?.isDirectory()) {
  await mkdir(".git/hooks", { recursive: true });
  for (const hook of ["pre-commit", "commit-msg"]) {
    const target = `.git/hooks/${hook}`;
    try {
      await copyFile(`git-hooks/${hook}`, target, constants.COPYFILE_EXCL);
      await chmod(target, 0o755);
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
    }
  }
}

import assert from "node:assert/strict";
import { test } from "node:test";
import { isConventional } from "./commit-message.mts";

test("accepte une portée et une rupture, avec un corps de message", () => {
  assert.equal(
    isConventional("feat(docker)!: modifie le démarrage\n\nDétails"),
    true,
  );
});

test("refuse un type inconnu et une description manquante", () => {
  assert.equal(isConventional("update: outils"), false);
  assert.equal(isConventional("fix: \n\nDétails"), false);
});

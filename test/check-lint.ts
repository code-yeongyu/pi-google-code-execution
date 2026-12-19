import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

// Run only from `check`: the extension's npm/Vitest tests don't require Bun.
// Feed source as data, never execute the fixtures or put broken files in the tree.
function lint(input: string) {
	return spawnSync(
		process.execPath,
		["lint", "--no-script", "--deny-warnings", "--format=unix", "--stdin", "--stdin-filename=test/fixture.test.ts"],
		{ input, encoding: "utf8" },
	);
}

const violations: [string, string][] = [
	// useConst, noExplicitAny, noNonNullAssertion, useImportType
	["eslint(prefer-const)", "let value = 1; export const result = value;"],
	["typescript(no-explicit-any)", "export type Value = any;"],
	["typescript(no-non-null-assertion)", "export const read = (value: string | null) => value!;"],
	["typescript(consistent-type-imports)", 'import { Stats } from "node:fs"; export type Value = Stats;'],
	["typescript(no-import-type-side-effects)", 'import { type Stats } from "node:fs"; export type Value = Stats;'],
	// Representative recommended rules, including checks outside Bun's correctness category.
	["eslint(eqeqeq)", "export const check = (value: unknown) => value == 1;"],
	["eslint(no-var)", "export var value = 1;"],
	["eslint(one-var)", "export const a = 1, b = 2;"],
	["eslint(no-unused-vars)", "const unused = 1; export const value = 2;"],
	["eslint(no-debugger)", "debugger;"],
	["eslint(no-restricted-syntax)", "let value: number; export const result = (value = 1); export { value };"],
	["eslint(no-restricted-syntax)", "export function read() { let x; x = 1; x++; return x; }"],
	["typescript(no-floating-promises)", "export function start() { Promise.resolve(1); }"],
	["vitest(no-focused-tests)", 'import { it, expect } from "vitest"; it.only("case", () => expect(1).toBe(1));'],
	["vitest(no-disabled-tests)", 'import { it, expect } from "vitest"; it.skip("case", () => expect(1).toBe(1));'],
];

for (const [rule, input] of violations) {
	const { status, stdout, stderr } = lint(input);
	assert.equal(status, 1, `${rule}: ${stdout}${stderr}`);
	assert.ok(stdout.includes(`[Error/${rule}]`), `Expected ${rule}, got: ${stdout}${stderr}`);
}

// Biome's four explicit exceptions must stay legal, even with warnings denied.
const allowed = lint(String.raw`
	import { join } from "path";
	export interface Empty {}
	export const control = /\x00/;
	export const read = (obj: { name: string }) => join(obj["name"], "file");
`);
assert.equal(allowed.status, 0, allowed.stdout + allowed.stderr);

function format(input: string) {
	return spawnSync(process.execPath, ["fmt", "--no-script", "--stdin-filepath=src/fixture.ts"], {
		input,
		encoding: "utf8",
	});
}

const formatted = format('import {b} from "b";\nimport {a} from "a";\nexport function sum(){return a+b}');
assert.equal(formatted.status, 0, formatted.stderr);
assert.equal(
	formatted.stdout,
	'import { a } from "a";\nimport { b } from "b";\nexport function sum() {\n\treturn a + b;\n}\n',
);
assert.equal(format("export const invalid = ;").status, 2, "Formatting invalid syntax must fail");

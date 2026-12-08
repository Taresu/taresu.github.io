import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function run(command, args, options = {}) {
  return spawnSync(command, args, {
    encoding: 'utf8',
    shell: false,
    ...options,
    env: { ...process.env, ...options.env },
  });
}

function withTemporaryRepository(callback) {
  const repository = mkdtempSync(path.join(os.tmpdir(), 'portfolio-hooks-'));
  const initialized = run('git', ['init', '--quiet'], { cwd: repository });
  assert.equal(initialized.status, 0, initialized.stderr);

  try {
    callback(repository);
  } finally {
    rmSync(repository, { recursive: true, force: true });
  }
}

test('pre-commit accepts clean staged content and rejects whitespace errors', () => {
  withTemporaryRepository(repository => {
    const hook = path.join(projectRoot, '.githooks', 'pre-commit');
    const stagedFile = path.join(repository, 'example.txt');

    writeFileSync(stagedFile, 'clean content\n');
    assert.equal(run('git', ['add', 'example.txt'], { cwd: repository }).status, 0);
    const cleanResult = run(hook, [], { cwd: repository });
    assert.equal(cleanResult.status, 0, cleanResult.stderr);

    writeFileSync(stagedFile, 'trailing whitespace  \n');
    assert.equal(run('git', ['add', 'example.txt'], { cwd: repository }).status, 0);
    const invalidResult = run(hook, [], { cwd: repository });
    assert.notEqual(invalidResult.status, 0, 'the hook must reject staged whitespace errors');
  });
});

test('pre-commit rejects local-only paths even when force-added', () => {
  withTemporaryRepository(repository => {
    const hook = path.join(projectRoot, '.githooks', 'pre-commit');

    for (const target of [
      'CLAUDE.md',
      'docs/private/notes.md',
      'docs/superpowers/plans/plan.md',
      '.claude/settings.local.json',
      'graphify-out/graph.json',
      '.ai-memory.toml',
    ]) {
      mkdirSync(path.dirname(path.join(repository, target)), { recursive: true });
      writeFileSync(path.join(repository, target), 'local only\n');
      assert.equal(run('git', ['add', '--force', target], { cwd: repository }).status, 0);
      const result = run(hook, [], { cwd: repository });
      assert.notEqual(result.status, 0, `${target} must not be committable`);
      assert.equal(run('git', ['rm', '--cached', '--quiet', target], { cwd: repository }).status, 0);
    }
  });
});

test('hooks enforce the optional local pattern list', () => {
  withTemporaryRepository(repository => {
    const preCommit = path.join(projectRoot, '.githooks', 'pre-commit');
    const commitMsg = path.join(projectRoot, '.githooks', 'commit-msg');
    const stagedFile = path.join(repository, 'example.txt');
    const messageFile = path.join(repository, 'message.txt');

    writeFileSync(stagedFile, 'contains the Blocked-Sample token\n');
    assert.equal(run('git', ['add', 'example.txt'], { cwd: repository }).status, 0);
    writeFileSync(messageFile, 'docs: mention blocked-sample\n# comment line\n');

    assert.equal(run(preCommit, [], { cwd: repository }).status, 0, 'no pattern list means no restriction');
    assert.equal(run(commitMsg, [messageFile], { cwd: repository }).status, 0);

    writeFileSync(
      path.join(repository, '.git', 'info', 'blocked-patterns'),
      '# comments and blank lines are ignored\n\nblocked-sample\n',
    );

    assert.notEqual(run(preCommit, [], { cwd: repository }).status, 0, 'matching staged content must be rejected');
    assert.notEqual(run(commitMsg, [messageFile], { cwd: repository }).status, 0, 'matching messages must be rejected');

    writeFileSync(stagedFile, 'clean content\n');
    assert.equal(run('git', ['add', 'example.txt'], { cwd: repository }).status, 0);
    writeFileSync(messageFile, 'docs: clean message\n# blocked-sample in a comment is ignored\n');
    assert.equal(run(preCommit, [], { cwd: repository }).status, 0);
    assert.equal(run(commitMsg, [messageFile], { cwd: repository }).status, 0);
  });
});

test('pre-push propagates the static verification result', () => {
  withTemporaryRepository(repository => {
    const hook = path.join(projectRoot, '.githooks', 'pre-push');
    writeFileSync(
      path.join(repository, 'package.json'),
      JSON.stringify({
        scripts: {
          'verify:static': 'node -e "process.exit(Number(process.env.VERIFY_EXIT || 0))"',
          'test:hygiene': 'node -e "process.exit(Number(process.env.HYGIENE_EXIT || 0))"',
        },
      }),
    );

    const success = run(hook, [], { cwd: repository, env: { VERIFY_EXIT: '0', HYGIENE_EXIT: '0' } });
    assert.equal(success.status, 0, success.stderr);

    const failure = run(hook, [], { cwd: repository, env: { VERIFY_EXIT: '23', HYGIENE_EXIT: '0' } });
    assert.equal(failure.status, 23, 'the hook must block a push when verification fails');

    const hygieneFailure = run(hook, [], { cwd: repository, env: { VERIFY_EXIT: '0', HYGIENE_EXIT: '29' } });
    assert.equal(hygieneFailure.status, 29, 'the hook must block a push when repository hygiene fails');
  });
});

test('pre-push re-checks outgoing commits against local-only paths and patterns', () => {
  withTemporaryRepository(repository => {
    const hook = path.join(projectRoot, '.githooks', 'pre-push');
    const zero = '0'.repeat(40);
    const git = (...args) => run('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], { cwd: repository });
    const push = sha => run(hook, [], { cwd: repository, input: `refs/heads/main ${sha} refs/heads/main ${zero}\n` });
    const head = () => git('rev-parse', 'HEAD').stdout.trim();

    writeFileSync(
      path.join(repository, 'package.json'),
      JSON.stringify({ scripts: { 'verify:static': 'node -e ""', 'test:hygiene': 'node -e ""' } }),
    );
    assert.equal(git('add', 'package.json').status, 0);
    assert.equal(git('commit', '--quiet', '--no-verify', '-m', 'chore: base').status, 0);
    assert.equal(push(head()).status, 0, 'clean history must be pushable');

    writeFileSync(path.join(repository, '.git', 'info', 'blocked-patterns'), 'blocked-sample\n');
    writeFileSync(path.join(repository, 'note.txt'), 'has a Blocked-Sample token\n');
    assert.equal(git('add', 'note.txt').status, 0);
    assert.equal(git('commit', '--quiet', '--no-verify', '-m', 'docs: note').status, 0);
    assert.notEqual(push(head()).status, 0, 'a skipped commit hook must not let blocked content be pushed');

    assert.equal(git('reset', '--quiet', '--hard', 'HEAD~1').status, 0);
    writeFileSync(path.join(repository, 'CLAUDE.md'), 'local only\n');
    assert.equal(git('add', '--force', 'CLAUDE.md').status, 0);
    assert.equal(git('commit', '--quiet', '--no-verify', '-m', 'docs: rules').status, 0);
    assert.notEqual(push(head()).status, 0, 'local-only paths must not be pushed');
  });
});

test('hooks:install configures the repository to use versioned hooks', () => {
  withTemporaryRepository(repository => {
    const packageJson = JSON.parse(readFileSync(path.join(projectRoot, 'package.json'), 'utf8'));
    const installCommand = packageJson.scripts?.['hooks:install'];
    assert.ok(installCommand, 'package.json must expose the hooks:install command');

    const installation = run('sh', ['-c', installCommand], { cwd: repository });
    assert.equal(installation.status, 0, installation.stderr);

    const configuredPath = run('git', ['config', '--get', 'core.hooksPath'], { cwd: repository });
    assert.equal(configuredPath.status, 0, configuredPath.stderr);
    assert.equal(configuredPath.stdout.trim(), '.githooks');
  });
});

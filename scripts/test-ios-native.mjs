import {mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
const directory = await mkdtemp(join(tmpdir(), 'matthew-native-test-'));
try {
  const binary = join(directory, 'native-tests');
  for (const [command, args] of [
    ['xcrun', ['swiftc', '-parse-as-library', '-module-cache-path', join(directory, 'modules'), 'ios/MatthewEnglish/LearningStore.swift', 'ios/MatthewEnglish/LocalAssets.swift', 'ios/Tests/NativeTests.swift', '-o', binary]],
    [binary, []],
  ]) {
    const result = spawnSync(command, args, {stdio:'inherit'});
    if (result.error) throw result.error;
    if (result.status !== 0) throw Error(`${command} failed (${result.status})`);
  }
} finally { await rm(directory, {recursive:true, force:true}); }

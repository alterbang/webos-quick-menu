// A standalone install must not overwrite an existing upstream installation.
import { HERE, ok, done } from './setup.mjs';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawnSync } from 'child_process';

const t = fs.mkdtempSync(path.join(os.tmpdir(), 'quickmenu-migration-'));
const project = path.join(t, 'project'), root = path.join(t, 'var/lib/webos-quick-menu');
fs.mkdirSync(project);
fs.mkdirSync(path.join(t, 'usr/palm/applications/com.webos.app.quicksettings'), { recursive: true });
fs.mkdirSync(path.join(root, 'state'), { recursive: true });
fs.mkdirSync(path.join(project, 'webos5'));
fs.mkdirSync(path.join(t, 'bin'));
fs.writeFileSync(path.join(t, 'bin/id'), '#!/bin/sh\necho 0\n', { mode: 0o755 });
fs.writeFileSync(path.join(project, 'webos5/install.sh'), 'echo unexpected > "' + t + '/called"\n');
const script = fs.readFileSync(path.join(HERE, 'install.sh'), 'utf8')
  .replace(/\/(var\/lib|usr\/palm|tmp|proc)\//g, t + '/$1/');
fs.writeFileSync(path.join(project, 'install.sh'), script);
fs.writeFileSync(path.join(root, 'state/parts'), 'menu\n');
const result = spawnSync('sh', [path.join(project, 'install.sh')], { encoding: 'utf8', env: { ...process.env, PATH: path.join(t, 'bin') + ':' + process.env.PATH } });
ok('refuses to overwrite an upstream installation', result.status === 1 && /Remove the original/.test(result.stdout));
ok('leaves the upstream installation untouched', fs.readFileSync(path.join(root, 'state/parts'), 'utf8') === 'menu\n' && !fs.existsSync(path.join(t, 'called')));
fs.writeFileSync(path.join(root, 'state/parts'), 'panel\nmenu\n');
const mixed = spawnSync('sh', [path.join(project, 'install.sh')], { encoding: 'utf8', env: { ...process.env, PATH: path.join(t, 'bin') + ':' + process.env.PATH } });
ok('also refuses a mixed upstream installation', mixed.status === 1 && !fs.existsSync(path.join(t, 'called')));
fs.rmSync(path.join(root, 'state/parts'));
fs.mkdirSync(path.join(t, 'proc'));
fs.writeFileSync(path.join(t, 'proc/mounts'), 'source ' + t + '/usr/palm/applications/com.webos.app.quicksettings none\n');
const mounted = spawnSync('sh', [path.join(project, 'install.sh')], { encoding: 'utf8', env: { ...process.env, PATH: path.join(t, 'bin') + ':' + process.env.PATH } });
ok('refuses an upstream bind mount even without state', mounted.status === 1 && !fs.existsSync(path.join(t, 'called')));
fs.rmSync(t, { recursive: true });
done('INSTALL');

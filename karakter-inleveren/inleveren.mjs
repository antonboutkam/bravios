import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline/promises';
import { setTimeout as sleep } from 'node:timers/promises';

const source = 'antonboutkam/bravios';
const helper = path.dirname(fileURLToPath(import.meta.url));
const catalog = 'public_html/gameplay/characters/characters.json';
const generated = ['public_html/engine/characters/catalog.mjs', 'public_html/engine/characters/callback-imports.mjs'];
const branch = 'inleveren/karakter';
const sshUrl = repo => `git@github.com:${repo}.git`;
process.env.GH_HOST = 'github.com';

function call(command, args, live = false) {
    const result = spawnSync(command, args, {
        encoding: 'utf8', stdio: live ? 'inherit' : ['inherit', 'pipe', 'pipe'], maxBuffer: 32 * 1024 * 1024
    });
    if (result.error) throw result.error;
    return result;
}
function run(command, args, live = false) {
    const r = call(command, args, live);
    if (r.status !== 0) throw Error(r.stderr?.trim() || `${command} ${args[0]} is afgebroken.`);
    return (r.stdout || '').trim();
}
const git = (...args) => run('git', args);
const gh = (...args) => run('gh', args);
const succeeds = (...args) => call('git', args).status === 0;
const progress = (...args) => run('git', args, true);
const gitFile = name => git('rev-parse', '--git-path', name);
const merging = () => fs.existsSync(gitFile('MERGE_HEAD'));
function repositoryName(url) {
    const match = /^(?:git@github\.com:|https:\/\/github\.com\/|ssh:\/\/git@github\.com\/)([^/]+\/[^/]+)$/i.exec(url);
    return match?.[1].replace(/\.git$/, '').toLowerCase();
}
function verifyRemote(name, permitted) {
    for (const flags of [[], ['--push']]) {
        const urls = git('remote', 'get-url', ...flags, '--all', name).split(/\r?\n/);
        if (urls.length !== 1 || !permitted.includes(repositoryName(urls[0]))) {
            throw Error(`Remote ${name} wijst naar een onverwachte repository. Controleer git remote -v.`);
        }
    }
}
async function selectRepository(input) {
    let candidate = input || process.cwd();
    const ui = createInterface({ input: process.stdin, output: process.stdout });
    try {
        for (;;) {
            candidate = candidate.trim().replace(/^"(.*)"$/, '$1');
            const r = call('git', ['-C', candidate, 'rev-parse', '--show-toplevel']);
            if (r.status === 0) {
                process.chdir(r.stdout.trim());
                const origin = call('git', ['remote', 'get-url', 'origin']);
                const upstream = call('git', ['remote', 'get-url', 'upstream']);
                if ([origin, upstream].some(remote => remote.status === 0 && repositoryName(remote.stdout.trim()) === source)) return;
            }
            candidate = await ui.question('Plak het volledige pad naar je bestaande Bravios-map en druk op Enter: ');
        }
    } finally { ui.close(); }
}

function idsAt(stage) {
    const data = JSON.parse(git('show', `:${stage}:${catalog}`));
    if (!Array.isArray(data) || data.some(id => typeof id !== 'string') || new Set(data).size !== data.length) {
        throw Error('Onverwachte indeling van characters.json.');
    }
    return data;
}
function resolveCatalog() {
    // De workshop voegt IDs toe. Een verwijdering of herschikking kan een bewuste keuze zijn.
    const [base, local, upstream] = [1, 2, 3].map(idsAt);
    for (const side of [local, upstream]) {
        if (JSON.stringify(side.filter(id => base.includes(id))) !== JSON.stringify(base)) {
            throw Error('Een bestaande karakternaam is verplaatst of verwijderd.');
        }
    }
    const ids = [...new Set([...upstream, ...local])];
    fs.writeFileSync(catalog, JSON.stringify(ids, null, 2) + '\n');
    git('add', '--', catalog);
}

function prepareCatalogs() {
    // De generator importeert de bestaande catalogus bij het opstarten.
    for (const file of generated) {
        if (git('ls-files', '--unmerged', '--', file)) {
            git('checkout', 'MERGE_HEAD', '--', file);
        }
    }
    run(process.execPath, ['scripts/prepare-characters.mjs'], true);
    git('add', '--', ...generated);
}

function update(target) {
    const merge = call('git', ['merge', '--no-ff', '--no-commit', target]);
    if (merge.status !== 0 && !merging()) throw Error(merge.stderr || merge.stdout);
    let conflicts = git('diff', '--name-only', '--diff-filter=U').split('\n').filter(Boolean);
    if (conflicts.includes(catalog)) {
        try { resolveCatalog(); conflicts = conflicts.filter(file => file !== catalog); }
        catch (error) { console.warn(error.message); }
    }
    const manual = conflicts.filter(file => !generated.includes(file));
    if (manual.length) throw Error('Los deze conflicten op, voer git add uit voor die bestanden en start het script opnieuw:\n' + manual.join('\n'));
    prepareCatalogs();
    if (merging() || !succeeds('diff', '--cached', '--quiet')) progress('commit', '-m', 'Werk de karaktercatalogus bij met de nieuwste Bravios-versie');
}

async function submit() {
    if (Number(process.versions.node.split('.')[0]) < 18) throw Error('Node.js 18 of hoger is nodig.');
    await selectRepository(process.argv[2]);
    console.log('Bravios-map:', process.cwd());
    if (['rebase-merge','rebase-apply','CHERRY_PICK_HEAD','REVERT_HEAD','sequencer'].some(name => fs.existsSync(gitFile(name)))) {
        throw Error('Rond de lopende Git-bewerking af en start opnieuw.');
    }
    const current = git('symbolic-ref', '--short', 'HEAD');
    const pending = merging();
    const mergeMarker = gitFile('bravios-inleveren-merge');
    if (pending && (current !== branch || !fs.existsSync(mergeMarker) || fs.readFileSync(mergeMarker,'utf8') !== git('rev-parse','MERGE_HEAD'))) {
        throw Error('Rond eerst de bestaande merge af.');
    }
    if (current !== branch && succeeds('show-ref', '--verify', '--quiet', 'refs/heads/' + branch)) {
        throw Error(`Er bestaat al een branch ${branch}. Ga terug naar die branch of geef de bestaande branch een andere naam.`);
    }
    if (call('gh', ['api','user','--jq','.login']).status !== 0) {
        run('gh', ['auth','login','--hostname','github.com','--git-protocol','ssh','--skip-ssh-key','--web'], true);
    }
    const account = JSON.parse(gh('api','user'));
    const login = account.login;
    if (login.toLowerCase() === 'antonboutkam') throw Error('Log bij GitHub CLI in met je eigen studentenaccount (gh auth switch of gh auth login).');
    // Gebruik dezelfde SSH-client als Git, ook bij Git voor Windows.
    const sshTest = `!f() {
        cmd=\${GIT_SSH_COMMAND:-$(git config --get core.sshCommand)}
        if test -n "$cmd"; then eval "$cmd -T git@github.com";
        else "\${GIT_SSH:-ssh}" -T git@github.com; fi
    }; f`;
    const greeting = call('git', ['-c', 'alias.bravios-account=' + sshTest, 'bravios-account']);
    const message = greeting.stdout + greeting.stderr;
    const sshLogin = /Hi ([a-z0-9-]+)! You've successfully authenticated/i.exec(message)?.[1];
    if (!sshLogin) throw Error('GitHub kon je SSH-account niet bevestigen. Controleer je sleutel met ssh -T git@github.com.\n' + message.trim());
    if (login.toLowerCase() !== sshLogin.toLowerCase()) {
        throw Error(`Je SSH-sleutel hoort bij ${sshLogin}, maar GitHub CLI gebruikt ${login}. Voer gh auth login uit met ${sshLogin} en start opnieuw.`);
    }
    console.log('GitHub-account:', login);
    const fork = login + '/bravios';
    const remotes = git('remote').split('\n');
    verifyRemote('origin', [source, fork.toLowerCase()]);
    if (remotes.includes('upstream')) verifyRemote('upstream', [source]);
    if (!remotes.includes('upstream')) git('remote','add','upstream',sshUrl(source));
    const base = gh('api','repos/' + source,'--jq','.default_branch');
    progress('fetch','upstream','refs/heads/' + base + ':refs/remotes/upstream/' + base);
    const target = 'refs/remotes/upstream/' + base;
    git('merge-base','HEAD',target);

    if (current !== branch) progress('checkout','-b',branch);
    for (const [field, value] of [['user.name',login], ['user.email',account.id + '+' + login + '@users.noreply.github.com']]) {
        if (!succeeds('config','--get',field)) git('config','--local',field,value);
    }
    if (!pending) {
        const relative = path.relative(process.cwd(), helper).split(path.sep).join('/');
        const paths = ['.'];
        // Een los uitgepakt inleverpakket hoort niet in het karakter-PR.
        if (relative && !relative.startsWith('../') && !path.isAbsolute(relative) && !git('ls-files','--',relative)) paths.push(':(exclude,literal)' + relative);
        git('add','-A','--',...paths);
        if (!succeeds('diff','--cached','--quiet')) progress('commit','-m','Lever mijn Bravios-karakter in');
        fs.writeFileSync(mergeMarker, git('rev-parse',target));
        update(target);
    } else {
        const conflicts = git('diff','--name-only','--diff-filter=U').split('\n').filter(Boolean);
        if (conflicts.some(file => !generated.includes(file))) throw Error('Los de overgebleven conflicten op en gebruik git add:\n' + conflicts.join('\n'));
        prepareCatalogs();
        progress('commit','--no-edit');
        fs.writeFileSync(mergeMarker, git('rev-parse',target));
        update(target);
    }
    fs.rmSync(mergeMarker, {force:true});
    if (succeeds('diff','--quiet',target,'HEAD')) throw Error('Je branch bevat geen wijzigingen ten opzichte van de bron. Is je karakter opgeslagen in deze map?');
    console.log('Persoonlijke fork controleren...');
    const endpoint = 'repos/' + fork;
    if (call('gh',['api',endpoint,'--jq','.full_name']).status !== 0) {
        run('gh',['repo','fork',source,'--clone=false','--remote=false'],true);
    }
    let repo;
    for (let attempt = 0; attempt < 12; attempt++) {
        const r = call('gh',['api',endpoint]);
        if (r.status === 0) { repo = JSON.parse(r.stdout); break; }
        await sleep(2000);
    }
    if (repo?.owner?.login.toLowerCase() !== login.toLowerCase() || repo?.parent?.full_name.toLowerCase() !== source) {
        throw Error(`Geen bevestigde fork op ${fork}. Controleer of je fork bravios heet en start opnieuw.`);
    }
    // Werk bestaande origin-trackingrefs bij vanuit de fork voor we pushen.
    git('remote','set-url','origin',sshUrl(fork));
    if (succeeds('config','--get','remote.origin.pushurl')) git('remote','set-url','--push','origin',sshUrl(fork));
    verifyRemote('origin',[fork.toLowerCase()]);
    progress('fetch','--prune','origin');
    progress('push','--set-upstream','origin','HEAD:refs/heads/' + branch);
    const url = `https://github.com/${source}/compare/${encodeURIComponent(base)}...${login}:${branch}?expand=1`;
    console.log('Je werk staat op je fork. Open deze pagina en klik op Create pull request:\n' + url);
    if (process.platform === 'win32') call('rundll32.exe',['url.dll,FileProtocolHandler',url]);
    if (process.platform === 'darwin') call('open',[url]);
}
submit().catch(error => { console.error(error.message); process.exitCode = 1; });

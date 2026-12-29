import test from 'node:test';
import assert from 'node:assert/strict';
import {resolvePackage} from './npm.mjs';
import {packages} from '../build.mjs';

for (const item of packages.filter(p => p.ecosystem === 'javascript')) {
  test(item.name + ' only switches to the verified registry listing', async () => {
    const pkg = structuredClone(item);
    const name = '@spirket/' + pkg.name;
    const metadata = {name, repository:{url:'git+' + pkg.repo + '.git'}, maintainers:[{name:'spirket'}]};
    await resolvePackage(pkg, async () => new Response(null, {status:404}));
    await resolvePackage(pkg, async () => Response.json({...metadata,maintainers:[]}));
    await resolvePackage(pkg, async () => Response.json({...metadata,repository:{url:'other'}}));
    await resolvePackage(pkg, async () => Response.json({...metadata,maintainers:[{name:'other'}]}));
    assert.deepEqual(pkg.install,item.install);
    assert.equal(await resolvePackage(pkg, async () => Response.json(metadata)), name);
    for(const entry of Object.values(pkg.install)) {
      assert.equal(entry.command,'npm install ' + name);
      assert.equal(entry.registry[1],'https://www.npmjs.com/package/' + name);
    }
  });
}

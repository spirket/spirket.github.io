// Only link to verified public entries from the expected owner and source repo.
export async function resolvePackage(pkg, request = fetch) {
  if (pkg.ecosystem !== 'javascript' || !pkg.repo) return;
  const name = '@spirket/' + pkg.name;
  try {
    const response = await request('https://registry.npmjs.org/' + name.replace('/', '%2f') + '/latest', {
      signal: AbortSignal.timeout(8000)
    });
    if (response.status === 404) return;
    if (!response.ok) throw new Error('npm returned ' + response.status);
    const meta = await response.json();
    if (meta.name !== name || !meta.maintainers?.some(user => user.name === 'kindslayer')
        || meta.repository?.url !== 'git+' + pkg.repo + '.git') return;
    for (const entry of Object.values(pkg.install)) {
      entry.command = 'npm install ' + name;
      entry.registry = ['npm', 'https://www.npmjs.com/package/' + name];
    }
    return name;
  } catch (error) {
    console.warn('Using direct download for', name, error.message);
  }
}

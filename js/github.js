// Saves recipes and photos as commits in your GitHub repo.
const toBase64 = (bytes) => {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};
export const textToBase64 = (text) => toBase64(new TextEncoder().encode(text));
export const base64ToText = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), (c) => c.charCodeAt(0)));

export class SaveError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

export class Repo {
  constructor({ owner, repo, branch = 'main', token }, fetcher = (...a) => fetch(...a)) {
    Object.assign(this, { owner, repo, branch, token, fetcher });
  }

  async call(path, method = 'GET', body) {
    const base = `https://api.github.com/repos/${encodeURIComponent(this.owner)}/${encodeURIComponent(this.repo)}`;
    let res;
    try {
      res = await this.fetcher(base + path, {
        method, cache: 'no-store',
        headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${this.token}`, 'X-GitHub-Api-Version': '2022-11-28' },
        body: body && JSON.stringify(body),
      });
    } catch { throw new SaveError('Couldn’t reach GitHub. Check your internet connection and try again.', 0); }
    if (res.ok) return res.json();
    const why = {
      401: 'GitHub didn’t accept your key. It may have expired. Make a new one and connect again.',
      403: 'Your key can’t change this repo. Give it “Contents: Read and write” permission.',
      404: 'GitHub couldn’t find that repo or file. Check the username, repo name and branch, and that your key covers this repo.',
      409: 'Something else changed the recipes at the same time. Try again.',
      422: 'GitHub rejected the save. Check that the branch name is right.',
    }[res.status] || `GitHub had a problem (${res.status}). Try again in a minute.`;
    throw new SaveError(why, res.status);
  }

  file(path) { return '/contents/' + path.split('/').map(encodeURIComponent).join('/'); }

  async check() {
    const info = await this.call('');
    if (info.permissions && !info.permissions.push) throw new SaveError('This key can read the repo but not save to it. Give it “Contents: Read and write” permission.', 403);
  }

  async read(path) {
    const f = await this.call(`${this.file(path)}?ref=${encodeURIComponent(this.branch)}`);
    // GitHub leaves out the content of files over 1 MB, so fetch the blob instead.
    const content = f.content || (await this.call(`/git/blobs/${f.sha}`)).content;
    return { json: JSON.parse(base64ToText(content)), sha: f.sha };
  }

  write(path, base64, message, sha) {
    return this.call(this.file(path), 'PUT', { message, content: base64, branch: this.branch, sha });
  }

  async remove(path, message) {
    const f = await this.call(`${this.file(path)}?ref=${encodeURIComponent(this.branch)}`);
    return this.call(this.file(path), 'DELETE', { message, sha: f.sha, branch: this.branch });
  }

  // Always change the newest copy, and retry if another save got in first.
  async changeRecipes(change, message) {
    for (let attempt = 1; ; attempt++) {
      const { json, sha } = await this.read('data/recipes.json');
      const recipes = change(json.recipes);
      try {
        await this.write('data/recipes.json', textToBase64(JSON.stringify({ ...json, recipes }, null, 2) + '\n'), message, sha);
        return recipes;
      } catch (e) {
        if (e.status !== 409 || attempt >= 3) throw e;
      }
    }
  }
}
export { toBase64 };

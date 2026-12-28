// Projects come from ../projects.json, the one list shared by this README,
// dionisius.seleniasync.com and yuriku.seleniasync.com. Edit that file, not this one.
//
// Fields per project:
//   id           short and permanent; themes look up the colour and emblem by it, and the
//                portfolio uses it in its links
//   name, fullName (optional, for the omikuji stick), subtitle, date ("July 2026"), description
//   status       Maintained | Finished | Ongoing | On hold (the last two show as WIP here)
//   version      v1 (original) | v2 (refined with AI assistance)
//   url          the public repository; leave it out while the repo is private, so nobody hits a 404
//   base         the templates it stands on, by role, e.g. { "be": "ayaka", "fe": "sandrone" }
//   stack, features, license
const list = require('../projects.json');

const STATUSES = ['Maintained', 'Finished', 'Ongoing', 'On hold'];

// stop the build on a typo here, before the sites copy the file
function check(p) {
  const fail = (why) => { throw new Error(`projects.json, "${p.id || p.name}": ${why}`); };
  for (const field of ['id', 'name', 'subtitle', 'date', 'status', 'version', 'description']) {
    if (typeof p[field] !== 'string' || !p[field]) fail(`"${field}" is missing`);
  }
  if (!STATUSES.includes(p.status)) fail(`status must be one of: ${STATUSES.join(', ')}`);
  if (!['v1', 'v2'].includes(p.version)) fail('version must be v1 or v2');
  if (Number.isNaN(Date.parse(`1 ${p.date}`))) fail('date must look like "July 2026"');
  if (!Array.isArray(p.stack)) fail('stack must be a list');
  if (p.url && !p.url.startsWith('https://')) fail('url must start with https://');
}
list.forEach(check);
if (new Set(list.map(p => p.id)).size !== list.length) throw new Error('projects.json: an id is used twice');

exports.projects = list.map(p => ({
  key: p.id,
  name: p.name,
  fullName: p.fullName,
  url: p.url,
  private: !p.url,
  version: p.version,
  status: p.status === 'Ongoing' || p.status === 'On hold' ? 'wip' : undefined,
  base: p.base,
  desc: p.description,
  stack: p.stack,
}));

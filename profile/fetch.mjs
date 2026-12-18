// Reads public GitHub data for the profile cards and saves it to profile/data/github.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(fs.readFileSync(path.join(DIR, 'config.json'), 'utf8'));
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;

if (!token) {
  console.log('No GITHUB_TOKEN set: skipping fetch. The cards will use sample data.');
  process.exit(0);
}

async function gql(query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      authorization: `bearer ${token}`,
      'content-type': 'application/json',
      'user-agent': 'profile-cards',
    },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.errors) {
    throw new Error(`GitHub GraphQL failed (${res.status}): ${JSON.stringify(json.errors || json)}`);
  }
  return json.data;
}

const login = config.username;

const main = await gql(
  `query ($login: String!) {
    user(login: $login) {
      name
      login
      followers { totalCount }
      pullRequests { totalCount }
      issues { totalCount }
      contributionsCollection {
        contributionYears
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date weekday contributionCount contributionLevel } }
        }
      }
    }
  }`,
  { login },
);
const user = main.user;
if (!user) throw new Error(`GitHub user "${login}" not found`);

// Commits, summed over every year the account has been active.
const years = user.contributionsCollection.contributionYears;
let commits = 0;
if (years.length) {
  const parts = years.map(
    (y) =>
      `y${y}: contributionsCollection(from: "${y}-01-01T00:00:00Z", to: "${y}-12-31T23:59:59Z") { totalCommitContributions }`,
  );
  const perYear = await gql(`query ($login: String!) { user(login: $login) { ${parts.join('\n')} } }`, { login });
  for (const y of years) commits += perYear.user[`y${y}`].totalCommitContributions;
}

// Repos I own (not forks): count, stars and language sizes.
let repos = 0;
let stars = 0;
const languages = new Map();
let cursor = null;
do {
  const page = await gql(
    `query ($login: String!, $cursor: String) {
      user(login: $login) {
        repositories(first: 100, after: $cursor, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
          totalCount
          pageInfo { hasNextPage endCursor }
          nodes {
            stargazerCount
            languages(first: 20, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name } } }
          }
        }
      }
    }`,
    { login, cursor },
  );
  const r = page.user.repositories;
  repos = r.totalCount;
  for (const repo of r.nodes) {
    stars += repo.stargazerCount;
    for (const e of repo.languages.edges) languages.set(e.node.name, (languages.get(e.node.name) || 0) + e.size);
  }
  cursor = r.pageInfo.hasNextPage ? r.pageInfo.endCursor : null;
} while (cursor);

const LEVELS = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
const cal = user.contributionsCollection.contributionCalendar;

const out = {
  login: user.login,
  name: user.name,
  followers: user.followers.totalCount,
  stats: {
    commits,
    prs: user.pullRequests.totalCount,
    issues: user.issues.totalCount,
    stars,
    repos,
  },
  languages: [...languages.entries()].sort((a, b) => b[1] - a[1]).map(([name, size]) => ({ name, size })),
  calendar: {
    total: cal.totalContributions,
    weeks: cal.weeks.map((w) =>
      w.contributionDays.map((d) => ({
        date: d.date,
        weekday: d.weekday,
        count: d.contributionCount,
        level: LEVELS[d.contributionLevel] ?? 0,
      })),
    ),
  },
};

fs.mkdirSync(path.join(DIR, 'data'), { recursive: true });
fs.writeFileSync(path.join(DIR, 'data', 'github.json'), JSON.stringify(out, null, 2) + '\n');
console.log(
  `Saved profile/data/github.json: ${commits} commits, ${out.stats.prs} PRs, ${out.stats.issues} issues, ${stars} stars, ${repos} repos, ${cal.totalContributions} contributions this year.`,
);

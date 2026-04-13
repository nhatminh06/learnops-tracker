import { db } from "@/lib/db";

const GITHUB_API_URL =
  process.env.GITHUB_API_URL || "https://api.github.com";

interface GitHubUserResponse {
  login: string;
  avatar_url: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
}

interface GitHubRepoResponse {
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  pushed_at: string | null;
  topics: string[];
}

async function githubFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${GITHUB_API_URL}${path}`, {
    headers: {
      Accept: "application/vnd.github.v3+json",
      ...(process.env.GITHUB_TOKEN && {
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      }),
    },
    next: { revalidate: 300 },
  });

  if (!res.ok) {
    throw new Error(
      `GitHub API error: ${res.status} ${res.statusText} for ${path}`
    );
  }

  return res.json() as Promise<T>;
}

export async function fetchGitHubProfile(username: string) {
  const data = await githubFetch<GitHubUserResponse>(`/users/${username}`);
  return {
    username: data.login,
    avatarUrl: data.avatar_url,
    bio: data.bio,
    publicRepos: data.public_repos,
    followers: data.followers,
    following: data.following,
  };
}

export async function fetchGitHubRepos(username: string) {
  const data = await githubFetch<GitHubRepoResponse[]>(
    `/users/${username}/repos?per_page=100&sort=pushed&direction=desc`
  );

  return data.map((repo) => ({
    name: repo.name,
    fullName: repo.full_name,
    description: repo.description,
    url: repo.html_url,
    language: repo.language,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    isForked: repo.fork,
    lastPushed: repo.pushed_at ? new Date(repo.pushed_at) : null,
    topics: repo.topics?.join(",") || null,
  }));
}

export async function syncGitHubData(username: string) {
  const [profile, repos] = await Promise.all([
    fetchGitHubProfile(username),
    fetchGitHubRepos(username),
  ]);

  const dbProfile = await db.gitHubProfile.upsert({
    where: { username },
    create: {
      username: profile.username,
      avatarUrl: profile.avatarUrl,
      bio: profile.bio,
      publicRepos: profile.publicRepos,
      followers: profile.followers,
      following: profile.following,
      lastFetched: new Date(),
    },
    update: {
      avatarUrl: profile.avatarUrl,
      bio: profile.bio,
      publicRepos: profile.publicRepos,
      followers: profile.followers,
      following: profile.following,
      lastFetched: new Date(),
    },
  });

  await db.gitHubRepo.deleteMany({
    where: { profileId: dbProfile.id },
  });

  if (repos.length > 0) {
    await db.gitHubRepo.createMany({
      data: repos.map((repo) => ({
        profileId: dbProfile.id,
        name: repo.name,
        fullName: repo.fullName,
        description: repo.description,
        url: repo.url,
        language: repo.language,
        stars: repo.stars,
        forks: repo.forks,
        isForked: repo.isForked,
        lastPushed: repo.lastPushed,
        topics: repo.topics,
      })),
    });
  }

  return { profile: dbProfile, reposCount: repos.length };
}

export async function getStoredGitHubData() {
  const profile = await db.gitHubProfile.findFirst({
    include: { repos: { orderBy: { stars: "desc" } } },
  });

  return profile;
}

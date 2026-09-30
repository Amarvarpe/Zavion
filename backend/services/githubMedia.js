const GITHUB_API = "https://api.github.com";

function getConfig() {
  const { GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO, GITHUB_BRANCH } =
    process.env;

  if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO || !GITHUB_BRANCH) {
    throw new Error("GitHub media storage environment variables are missing.");
  }

  return {
    token: GITHUB_TOKEN,
    owner: GITHUB_OWNER,
    repo: GITHUB_REPO,
    branch: GITHUB_BRANCH,
  };
}

function encodeRepoPath(filePath) {
  return filePath.split("/").map(encodeURIComponent).join("/");
}

async function githubRequest(endpoint, options = {}) {
  const config = getConfig();

  const response = await fetch(`${GITHUB_API}${endpoint}`, {
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${config.token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `GitHub API error (${response.status}): ${errorText.slice(0, 500)}`
    );
  }

  if (response.status === 204) return null;
  return response.json();
}

function repositoryPath(filePath) {
  const { owner, repo } = getConfig();
  return `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodeRepoPath(filePath)}`;
}

export async function getGitHubFile(filePath) {
  const { branch } = getConfig();

  try {
    return await githubRequest(
      `${repositoryPath(filePath)}?ref=${encodeURIComponent(branch)}`
    );
  } catch (error) {
    if (error.message.includes("GitHub API error (404)")) return null;
    throw error;
  }
}

export async function readGitHubFile(filePath) {
  const file = await getGitHubFile(filePath);
  if (!file) return null;

  return Buffer.from(file.content.replace(/\n/g, ""), "base64");
}

export async function writeGitHubFile(filePath, content, message) {
  const { branch } = getConfig();
  const existingFile = await getGitHubFile(filePath);

  const buffer = Buffer.isBuffer(content)
    ? content
    : Buffer.from(String(content), "utf8");

  const body = {
    message,
    content: buffer.toString("base64"),
    branch,
  };

  if (existingFile?.sha) {
    body.sha = existingFile.sha;
  }

  return githubRequest(repositoryPath(filePath), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export async function listGitHubDirectory(directoryPath) {
  const { branch } = getConfig();

  try {
    return await githubRequest(
      `${repositoryPath(directoryPath)}?ref=${encodeURIComponent(branch)}`
    );
  } catch (error) {
    if (error.message.includes("GitHub API error (404)")) return [];
    throw error;
  }
}

export async function deleteGitHubFile(filePath, message) {
  const { branch } = getConfig();
  const existingFile = await getGitHubFile(filePath);

  if (!existingFile?.sha) {
    const error = new Error("File not found in GitHub.");
    error.status = 404;
    throw error;
  }

  return githubRequest(repositoryPath(filePath), {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      sha: existingFile.sha,
      branch,
    }),
  });
}
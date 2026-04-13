export async function fetchUser(username) {
  const response = await fetch(`https://api.github.com/users/${username}`);

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('User not found');
    }
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const userData = await response.json();
  return userData;
}

export async function fetchRepositories(username) {
  const response = await fetch(`https://api.github.com/users/${username}/repos?per_page=5&sort=updated`);

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('User not found');
    }
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const reposData = await response.json();
  return reposData;
}

export async function getUserWithRepos(username) {
  try {
    const user = await fetchUser(username);
    const repos = await fetchRepositories(username);

    return {
      user,
      repos,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    throw new Error(`Failed to fetch user data: ${error.message}`);
  }
}

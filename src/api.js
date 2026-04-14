// GameSaving класс
export class GameSaving {
  constructor(id, created, userInfo) {
    this.id = id;
    this.created = created;
    this.userInfo = userInfo;
  }

  static fromJSON(json) {
    const data = JSON.parse(json);
    return new GameSaving(data.id, data.created, data.userInfo);
  }
}

// GameSavingLoader с использованием async/await
export class GameSavingLoader {
  static async load() {
    try {
      const data = await this.read();
      const saving = GameSaving.fromJSON(data);
      return saving;
    } catch (error) {
      throw new Error(`Failed to load game saving: ${error.message}`);
    }
  }

  static async read() {
    return new Promise((resolve) => {
      setTimeout(() => {
        const json = JSON.stringify({
          id: 12345,
          created: Date.now(),
          userInfo: {
            id: 1,
            name: 'Player',
            level: 10,
            points: 1000,
          },
        });
        resolve(json);
      }, 100);
    });
  }
}

// API функции для GitHub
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
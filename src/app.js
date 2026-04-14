import { getUserWithRepos, GameSavingLoader } from './api.js';

export function displayUserData(data) {
  const resultDiv = document.getElementById('result');
  
  if (!data || !data.user) {
    resultDiv.innerHTML = '<div class="error">No data available</div>';
    return;
  }
  
  const { user, repos } = data;
  
  let reposHtml = '<h3>Repositories:</h3><ul>';
  if (repos && repos.length > 0) {
    repos.forEach((repo) => {
      reposHtml += `<li><a href="${repo.html_url}" target="_blank">${repo.name}</a> - ⭐ ${repo.stargazers_count} stars</li>`;
    });
  } else {
    reposHtml += '<li>No repositories found</li>';
  }
  reposHtml += '</ul>';
  
  resultDiv.innerHTML = `
    <div class="user-info">
      <h2>${user.login}</h2>
      <img src="${user.avatar_url}" alt="${user.login}" width="100">
      <p>${user.bio || 'No bio available'}</p>
      <p>📁 Public repos: ${user.public_repos}</p>
      <p>👥 Followers: ${user.followers} | Following: ${user.following}</p>
      ${reposHtml}
    </div>
  `;
}

export function displayError(error) {
  const resultDiv = document.getElementById('result');
  resultDiv.innerHTML = `<div class="error">❌ Error: ${error.message}</div>`;
}

export function displayGameSaving(saving) {
  const resultDiv = document.getElementById('result');
  if (!saving) {
    resultDiv.innerHTML = '<div class="error">No game saving data available</div>';
    return;
  }
  
  resultDiv.innerHTML = `
    <div class="game-saving">
      <h2>🎮 Game Saving Loaded!</h2>
      <p><strong>ID:</strong> ${saving.id}</p>
      <p><strong>Created:</strong> ${new Date(saving.created).toLocaleString()}</p>
      <div class="user-info">
        <h3>User Info:</h3>
        <p><strong>Name:</strong> ${saving.userInfo.name}</p>
        <p><strong>Level:</strong> ${saving.userInfo.level}</p>
        <p><strong>Points:</strong> ${saving.userInfo.points}</p>
      </div>
    </div>
  `;
}

export async function handleFetch(username) {
  const resultDiv = document.getElementById('result');
  
  if (!username) {
    displayError(new Error('Please enter a username'));
    return false;
  }
  
  resultDiv.innerHTML = '<div class="loading">Loading...</div>';
  
  try {
    const userData = await getUserWithRepos(username);
    displayUserData(userData);
    return true;
  } catch (error) {
    displayError(error);
    return false;
  }
}

export async function handleGameSaving() {
  const resultDiv = document.getElementById('result');
  resultDiv.innerHTML = '<div class="loading">Loading game saving...</div>';
  
  try {
    const saving = await GameSavingLoader.load();
    displayGameSaving(saving);
    return saving;
  } catch (error) {
    displayError(error);
    return null;
  }
}

// Функция для инициализации приложения (экспортируем для тестирования)
export async function initApp() {
  console.log('App initialized');
  
  const fetchBtn = document.getElementById('fetchBtn');
  const usernameInput = document.getElementById('username');
  const gameSavingBtn = document.getElementById('gameSavingBtn');
  
  if (!fetchBtn || !usernameInput) {
    console.error('Required DOM elements not found');
    return false;
  }
  
  fetchBtn.addEventListener('click', async () => {
    const username = usernameInput.value.trim();
    await handleFetch(username);
  });
  
  if (gameSavingBtn) {
    gameSavingBtn.addEventListener('click', async () => {
      await handleGameSaving();
    });
  }
  
  const defaultUsername = usernameInput.value.trim();
  if (defaultUsername) {
    await handleFetch(defaultUsername);
  }
  return true;
}

// Async IIFE - всегда выполняется при загрузке модуля
(async () => {
  await initApp();
})();
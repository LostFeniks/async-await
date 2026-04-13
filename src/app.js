import { getUserWithRepos } from './api';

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

/* istanbul ignore next */
// Async IIFE - главная точка входа
(async () => {
  console.log('App initialized');

  const fetchBtn = document.getElementById('fetchBtn');
  const usernameInput = document.getElementById('username');

  if (!fetchBtn || !usernameInput) {
    console.error('Required DOM elements not found');
    return;
  }

  fetchBtn.addEventListener('click', async () => {
    const username = usernameInput.value.trim();
    await handleFetch(username);
  });

  // Загружаем данные по умолчанию при старте
  const defaultUsername = usernameInput.value.trim();
  if (defaultUsername) {
    await handleFetch(defaultUsername);
  }
})();

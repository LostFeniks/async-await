import { displayUserData, displayError, handleFetch, handleGameSaving, displayGameSaving, initApp } from '../src/app.js';
import { getUserWithRepos, GameSavingLoader } from '../src/api.js';

// Мокаем API модуль
jest.mock('../src/api.js');

describe('App Functions', () => {
  let resultDiv;

  beforeEach(() => {
    document.body.innerHTML = '<div id="result"></div>';
    resultDiv = document.getElementById('result');
    jest.clearAllMocks();
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  describe('displayUserData', () => {
    it('should display user data correctly', () => {
      const mockData = {
        user: {
          login: 'testuser',
          avatar_url: 'http://avatar.com/test.jpg',
          bio: 'Test bio',
          public_repos: 10,
          followers: 100,
          following: 50,
        },
        repos: [
          { name: 'repo1', html_url: 'http://repo1.com', stargazers_count: 5 },
          { name: 'repo2', html_url: 'http://repo2.com', stargazers_count: 3 },
        ],
      };

      displayUserData(mockData);
      expect(resultDiv.innerHTML).toContain('testuser');
      expect(resultDiv.innerHTML).toContain('Test bio');
    });

    it('should handle missing bio', () => {
      const mockData = {
        user: {
          login: 'testuser',
          avatar_url: 'http://avatar.com/test.jpg',
          public_repos: 10,
          followers: 100,
          following: 50,
        },
        repos: [],
      };

      displayUserData(mockData);
      expect(resultDiv.innerHTML).toContain('No bio available');
    });

    it('should handle null data', () => {
      displayUserData(null);
      expect(resultDiv.innerHTML).toContain('No data available');
    });

    it('should handle empty repos', () => {
      const mockData = {
        user: {
          login: 'testuser',
          avatar_url: 'http://avatar.com/test.jpg',
          bio: 'Test bio',
          public_repos: 0,
          followers: 0,
          following: 0,
        },
        repos: [],
      };

      displayUserData(mockData);
      expect(resultDiv.innerHTML).toContain('No repositories found');
    });

    it('should handle undefined data', () => {
      displayUserData(undefined);
      expect(resultDiv.innerHTML).toContain('No data available');
    });
  });

  describe('displayGameSaving', () => {
    it('should display game saving correctly', () => {
      const saving = {
        id: 12345,
        created: Date.now(),
        userInfo: {
          name: 'Player',
          level: 10,
          points: 1000,
        },
      };
      
      displayGameSaving(saving);
      expect(resultDiv.innerHTML).toContain('Game Saving Loaded');
      expect(resultDiv.innerHTML).toContain('Player');
      expect(resultDiv.innerHTML).toContain('<strong>Level:</strong> 10');
    });

    it('should handle null saving', () => {
      displayGameSaving(null);
      expect(resultDiv.innerHTML).toContain('No game saving data available');
    });

    it('should handle undefined saving', () => {
      displayGameSaving(undefined);
      expect(resultDiv.innerHTML).toContain('No game saving data available');
    });
  });

  describe('displayError', () => {
    it('should display error message', () => {
      const error = new Error('Test error message');
      displayError(error);
      expect(resultDiv.innerHTML).toContain('Test error message');
    });

    it('should display error without message', () => {
      const error = new Error();
      displayError(error);
      expect(resultDiv.innerHTML).toContain('Error:');
    });
  });

  describe('handleFetch', () => {
    it('should handle empty username', async () => {
      const result = await handleFetch('');
      expect(result).toBe(false);
      expect(resultDiv.innerHTML).toContain('Please enter a username');
    });

    it('should handle null username', async () => {
      const result = await handleFetch(null);
      expect(result).toBe(false);
      expect(resultDiv.innerHTML).toContain('Please enter a username');
    });

    it('should handle successful fetch', async () => {
      const mockData = {
        user: { login: 'testuser', avatar_url: '', bio: '', public_repos: 0, followers: 0, following: 0 },
        repos: [],
      };
      getUserWithRepos.mockResolvedValue(mockData);

      const result = await handleFetch('testuser');
      expect(result).toBe(true);
      expect(getUserWithRepos).toHaveBeenCalledWith('testuser');
    });

    it('should handle fetch error', async () => {
      const mockError = new Error('API Error');
      getUserWithRepos.mockRejectedValue(mockError);

      const result = await handleFetch('testuser');
      expect(result).toBe(false);
      expect(resultDiv.innerHTML).toContain('API Error');
    });
  });

  describe('handleGameSaving', () => {
    it('should handle successful game saving load', async () => {
      const mockSaving = {
        id: 12345,
        created: Date.now(),
        userInfo: { name: 'Player', level: 10, points: 1000 },
      };
      GameSavingLoader.load.mockResolvedValue(mockSaving);

      const result = await handleGameSaving();
      expect(result).toEqual(mockSaving);
      expect(GameSavingLoader.load).toHaveBeenCalled();
    });

    it('should handle game saving load error', async () => {
      const mockError = new Error('Load error');
      GameSavingLoader.load.mockRejectedValue(mockError);

      const result = await handleGameSaving();
      expect(result).toBeNull();
      expect(resultDiv.innerHTML).toContain('Load error');
    });
  });

  describe('initApp', () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <div class="container">
          <input type="text" id="username" value="testuser">
          <button id="fetchBtn">Fetch Repositories</button>
          <button id="gameSavingBtn">Load Game Saving</button>
          <div id="result"></div>
        </div>
      `;
    });

    it('should initialize app with all DOM elements', async () => {
      const mockData = {
        user: { login: 'testuser', avatar_url: '', bio: '', public_repos: 0, followers: 0, following: 0 },
        repos: [],
      };
      getUserWithRepos.mockResolvedValue(mockData);

      const result = await initApp();
      expect(result).toBe(true);
    });

    it('should handle missing fetch button', async () => {
      document.body.innerHTML = `
        <div class="container">
          <input type="text" id="username" value="testuser">
          <div id="result"></div>
        </div>
      `;
      
      const result = await initApp();
      expect(result).toBe(false);
    });

    it('should handle missing username input', async () => {
      document.body.innerHTML = `
        <div class="container">
          <button id="fetchBtn">Fetch Repositories</button>
          <div id="result"></div>
        </div>
      `;
      
      const result = await initApp();
      expect(result).toBe(false);
    });

    it('should handle fetch button click', async () => {
      const mockData = {
        user: { login: 'clickuser', avatar_url: '', bio: '', public_repos: 0, followers: 0, following: 0 },
        repos: [],
      };
      getUserWithRepos.mockResolvedValue(mockData);

      await initApp();
      
      const fetchBtn = document.getElementById('fetchBtn');
      const usernameInput = document.getElementById('username');
      usernameInput.value = 'clickuser';
      
      fetchBtn.click();
      
      await new Promise(resolve => setTimeout(resolve, 100));
      expect(getUserWithRepos).toHaveBeenCalledWith('clickuser');
    });

    it('should handle game saving button click', async () => {
      const mockSaving = {
        id: 12345,
        created: Date.now(),
        userInfo: { name: 'Player', level: 10, points: 1000 },
      };
      GameSavingLoader.load.mockResolvedValue(mockSaving);

      await initApp();
      
      const gameSavingBtn = document.getElementById('gameSavingBtn');
      gameSavingBtn.click();
      
      await new Promise(resolve => setTimeout(resolve, 100));
      expect(GameSavingLoader.load).toHaveBeenCalled();
    });

    it('should load default username on init', async () => {
      const mockData = {
        user: { login: 'testuser', avatar_url: '', bio: '', public_repos: 0, followers: 0, following: 0 },
        repos: [],
      };
      getUserWithRepos.mockResolvedValue(mockData);

      await initApp();
      
      expect(getUserWithRepos).toHaveBeenCalledWith('testuser');
    });

    it('should not load default username if empty', async () => {
      const usernameInput = document.getElementById('username');
      usernameInput.value = '';
      
      await initApp();
      
      expect(getUserWithRepos).not.toHaveBeenCalled();
    });
  });
});

// Отдельный describe для тестирования IIFE
describe('IIFE - Immediate Invoked Function Expression', () => {
  let originalConsoleLog;
  let originalConsoleError;

  beforeAll(() => {
    originalConsoleLog = console.log;
    originalConsoleError = console.error;
    console.log = jest.fn();
    console.error = jest.fn();
  });

  afterAll(() => {
    console.log = originalConsoleLog;
    console.error = originalConsoleError;
  });

  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  it('should execute IIFE and initialize app when module loads', async () => {
    // Создаем DOM элементы
    document.body.innerHTML = `
      <div class="container">
        <input type="text" id="username" value="iifeuser">
        <button id="fetchBtn">Fetch Repositories</button>
        <button id="gameSavingBtn">Load Game Saving</button>
        <div id="result"></div>
      </div>
    `;

    const mockData = {
      user: { login: 'iifeuser', avatar_url: '', bio: '', public_repos: 0, followers: 0, following: 0 },
      repos: [],
    };

    const { getUserWithRepos } = require('../src/api.js');
    getUserWithRepos.mockResolvedValue(mockData);

    // Перезагружаем модуль - IIFE выполнится автоматически
    await import('../src/app.js');

    // Даем время на выполнение асинхронных операций
    await new Promise(resolve => setTimeout(resolve, 100));

    // Проверяем, что getUserWithRepos был вызван с правильным username
    expect(getUserWithRepos).toHaveBeenCalledWith('iifeuser');
  });

  it('should handle IIFE when DOM elements are missing', async () => {
    // Очищаем DOM - нет нужных элементов
    document.body.innerHTML = '<div></div>';

    // Перезагружаем модуль
    await import('../src/app.js');

    await new Promise(resolve => setTimeout(resolve, 100));

    // Проверяем, что ошибка была залогирована
    expect(console.error).toHaveBeenCalledWith('Required DOM elements not found');
  });

  it('should handle IIFE when gameSavingBtn is missing', async () => {
    // Создаем DOM без кнопки gameSavingBtn
    document.body.innerHTML = `
      <div class="container">
        <input type="text" id="username" value="testuser">
        <button id="fetchBtn">Fetch Repositories</button>
        <div id="result"></div>
      </div>
    `;

    const mockData = {
      user: { login: 'testuser', avatar_url: '', bio: '', public_repos: 0, followers: 0, following: 0 },
      repos: [],
    };

    const { getUserWithRepos } = require('../src/api.js');
    getUserWithRepos.mockResolvedValue(mockData);

    await import('../src/app.js');
    await new Promise(resolve => setTimeout(resolve, 100));

    // Проверяем, что инициализация прошла успешно даже без gameSavingBtn
    expect(getUserWithRepos).toHaveBeenCalledWith('testuser');
  });

  it('should handle IIFE when fetch button click triggers error', async () => {
    document.body.innerHTML = `
      <div class="container">
        <input type="text" id="username" value="erroruser">
        <button id="fetchBtn">Fetch Repositories</button>
        <button id="gameSavingBtn">Load Game Saving</button>
        <div id="result"></div>
      </div>
    `;

    const mockError = new Error('Network error');
    const { getUserWithRepos } = require('../src/api.js');
    getUserWithRepos.mockRejectedValue(mockError);

    await import('../src/app.js');
    await new Promise(resolve => setTimeout(resolve, 100));

    const fetchBtn = document.getElementById('fetchBtn');
    fetchBtn.click();

    await new Promise(resolve => setTimeout(resolve, 100));

    const resultDiv = document.getElementById('result');
    expect(resultDiv.innerHTML).toContain('Network error');
  });

  it('should handle IIFE when game saving button click', async () => {
    document.body.innerHTML = `
      <div class="container">
        <input type="text" id="username" value="testuser">
        <button id="fetchBtn">Fetch Repositories</button>
        <button id="gameSavingBtn">Load Game Saving</button>
        <div id="result"></div>
      </div>
    `;

    const mockSaving = {
      id: 12345,
      created: Date.now(),
      userInfo: { name: 'Player', level: 10, points: 1000 },
    };

    const mockUserData = {
      user: { login: 'testuser', avatar_url: '', bio: '', public_repos: 0, followers: 0, following: 0 },
      repos: [],
    };

    const { getUserWithRepos, GameSavingLoader: GSL } = require('../src/api.js');
    getUserWithRepos.mockResolvedValue(mockUserData);
    GSL.load.mockResolvedValue(mockSaving);

    await import('../src/app.js');
    await new Promise(resolve => setTimeout(resolve, 100));

    const gameSavingBtn = document.getElementById('gameSavingBtn');
    gameSavingBtn.click();

    await new Promise(resolve => setTimeout(resolve, 100));

    expect(GSL.load).toHaveBeenCalled();
    const resultDiv = document.getElementById('result');
    expect(resultDiv.innerHTML).toContain('Game Saving Loaded');
  });
});
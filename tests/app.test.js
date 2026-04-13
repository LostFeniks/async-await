// Мокаем API модуль до импорта app.js
jest.mock('../src/api.js', () => ({
  getUserWithRepos: jest.fn(),
}));

// Импортируем после мока
import { displayUserData, displayError, handleFetch } from '../src/app.js';
import { getUserWithRepos } from '../src/api.js';

// Подавляем вывод консоли во время тестов
const originalConsoleLog = console.log;
const originalConsoleError = console.error;

beforeAll(() => {
  console.log = jest.fn();
  console.error = jest.fn();
});

afterAll(() => {
  console.log = originalConsoleLog;
  console.error = originalConsoleError;
});

describe('Display Functions', () => {
  let resultDiv;

  beforeEach(() => {
    document.body.innerHTML = '<div id="result"></div>';
    resultDiv = document.getElementById('result');
  });

  afterEach(() => {
    document.body.innerHTML = '';
    jest.clearAllMocks();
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
      expect(resultDiv.innerHTML).toContain('repo1');
      expect(resultDiv.innerHTML).toContain('repo2');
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

    it('should handle undefined data', () => {
      displayUserData(undefined);
      expect(resultDiv.innerHTML).toContain('No data available');
    });

    it('should handle empty repos array', () => {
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
  });

  describe('displayError', () => {
    it('should display error message', () => {
      const error = new Error('Test error message');
      displayError(error);
      expect(resultDiv.innerHTML).toContain('Test error message');
    });

    it('should display error with empty message', () => {
      const error = new Error();
      displayError(error);
      expect(resultDiv.innerHTML).toContain('Error:');
    });
  });

  describe('handleFetch', () => {
    beforeEach(() => {
      document.body.innerHTML = '<div id="result"></div>';
      getUserWithRepos.mockClear();
    });

    it('should handle empty username', async () => {
      const result = await handleFetch('');
      expect(result).toBe(false);
      expect(document.getElementById('result').innerHTML).toContain('Please enter a username');
    });

    it('should handle null username', async () => {
      const result = await handleFetch(null);
      expect(result).toBe(false);
      expect(document.getElementById('result').innerHTML).toContain('Please enter a username');
    });

    it('should handle successful fetch', async () => {
      const mockData = {
        user: { 
          login: 'testuser', 
          avatar_url: '', 
          bio: '', 
          public_repos: 0, 
          followers: 0, 
          following: 0 
        },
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
      expect(document.getElementById('result').innerHTML).toContain('API Error');
    });
  });
});
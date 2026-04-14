import { fetchUser, fetchRepositories, getUserWithRepos, GameSavingLoader, GameSaving } from '../src/api.js';

global.fetch = jest.fn();

describe('API Functions', () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  describe('fetchUser', () => {
    it('should fetch user successfully', async () => {
      const mockUser = { login: 'testuser', id: 123 };
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockUser,
      });

      const result = await fetchUser('testuser');
      expect(result).toEqual(mockUser);
      expect(fetch).toHaveBeenCalledWith('https://api.github.com/users/testuser');
    });

    it('should throw error when user not found', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
      });

      await expect(fetchUser('unknown')).rejects.toThrow('User not found');
    });

    it('should throw error on HTTP error', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      await expect(fetchUser('testuser')).rejects.toThrow('HTTP error! status: 500');
    });
  });

  describe('fetchRepositories', () => {
    it('should fetch repositories successfully', async () => {
      const mockRepos = [{ name: 'repo1' }, { name: 'repo2' }];
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockRepos,
      });

      const result = await fetchRepositories('testuser');
      expect(result).toEqual(mockRepos);
      expect(fetch).toHaveBeenCalledWith('https://api.github.com/users/testuser/repos?per_page=5&sort=updated');
    });

    it('should throw error when user not found', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
      });

      await expect(fetchRepositories('unknown')).rejects.toThrow('User not found');
    });

    it('should throw error on HTTP error', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 403,
      });

      await expect(fetchRepositories('testuser')).rejects.toThrow('HTTP error! status: 403');
    });
  });

  describe('getUserWithRepos', () => {
    it('should get user and repos successfully', async () => {
      const mockUser = { login: 'testuser', id: 123 };
      const mockRepos = [{ name: 'repo1' }];

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockUser,
      });
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockRepos,
      });

      const result = await getUserWithRepos('testuser');
      expect(result.user).toEqual(mockUser);
      expect(result.repos).toEqual(mockRepos);
      expect(result.timestamp).toBeDefined();
    });

    it('should handle errors gracefully when user fetch fails', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
      });

      await expect(getUserWithRepos('unknown')).rejects.toThrow('Failed to fetch user data');
    });

    it('should handle errors when repos fetch fails', async () => {
      const mockUser = { login: 'testuser', id: 123 };
      
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockUser,
      });
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      await expect(getUserWithRepos('testuser')).rejects.toThrow('Failed to fetch user data');
    });
  });

  describe('GameSaving', () => {
    it('should create GameSaving instance correctly', () => {
      const id = 12345;
      const created = Date.now();
      const userInfo = { id: 1, name: 'Player', level: 10, points: 1000 };
      
      const saving = new GameSaving(id, created, userInfo);
      
      expect(saving.id).toBe(id);
      expect(saving.created).toBe(created);
      expect(saving.userInfo).toEqual(userInfo);
    });

    it('should create GameSaving from JSON', () => {
      const json = JSON.stringify({
        id: 12345,
        created: 1234567890,
        userInfo: { id: 1, name: 'Player', level: 10, points: 1000 },
      });
      
      const saving = GameSaving.fromJSON(json);
      
      expect(saving).toBeInstanceOf(GameSaving);
      expect(saving.id).toBe(12345);
      expect(saving.created).toBe(1234567890);
      expect(saving.userInfo).toEqual({ id: 1, name: 'Player', level: 10, points: 1000 });
    });

    it('should throw error on invalid JSON', () => {
      const invalidJson = '{ invalid json }';
      expect(() => GameSaving.fromJSON(invalidJson)).toThrow();
    });
  });

  describe('GameSavingLoader', () => {
    describe('load', () => {
      it('should load game saving successfully using async/await', async () => {
        const saving = await GameSavingLoader.load();
        
        expect(saving).toBeInstanceOf(GameSaving);
        expect(saving.id).toBeDefined();
        expect(saving.created).toBeDefined();
        expect(saving.userInfo).toBeDefined();
        expect(saving.userInfo.name).toBe('Player');
      });

      it('should handle errors correctly', async () => {
        const originalRead = GameSavingLoader.read;
        GameSavingLoader.read = async () => {
          throw new Error('Network error');
        };
        
        await expect(GameSavingLoader.load()).rejects.toThrow('Failed to load game saving');
        
        GameSavingLoader.read = originalRead;
      });
    });

    describe('read', () => {
      it('should return valid JSON string', async () => {
        const data = await GameSavingLoader.read();
        
        expect(typeof data).toBe('string');
        
        const parsed = JSON.parse(data);
        expect(parsed).toHaveProperty('id');
        expect(parsed).toHaveProperty('created');
        expect(parsed).toHaveProperty('userInfo');
      });
    });
  });
});
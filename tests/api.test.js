import { fetchUser, fetchRepositories, getUserWithRepos } from '../src/api.js';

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

    it('should handle network error', async () => {
      fetch.mockRejectedValueOnce(new Error('Network error'));
      await expect(fetchUser('testuser')).rejects.toThrow('Network error');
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

      await expect(getUserWithRepos('unknown')).rejects.toThrow('Failed to fetch user data: User not found');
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
});
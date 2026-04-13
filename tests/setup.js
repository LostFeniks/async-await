// tests/setup.js
global.fetch = jest.fn();

beforeEach(() => {
  document.body.innerHTML = '';
});

afterEach(() => {
  jest.clearAllMocks();
});
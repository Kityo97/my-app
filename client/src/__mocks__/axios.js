const mockAxios = jest.fn();

mockAxios.get = jest.fn();
mockAxios.post = jest.fn();
mockAxios.create = jest.fn(() => mockAxios);

mockAxios.mockResolvedValue({ data: 0 });
mockAxios.get.mockResolvedValue({ data: 0 });
mockAxios.post.mockResolvedValue({});

module.exports = mockAxios;

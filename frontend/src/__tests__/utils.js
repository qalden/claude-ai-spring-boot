import { jsx as _jsx } from "react/jsx-runtime";
import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
const createTestQueryClient = () => new QueryClient({
    defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
    },
});
export function renderWithProviders(ui, options = {}) {
    const { initialRoute = '/', ...renderOptions } = options;
    const testQueryClient = createTestQueryClient();
    function AllTheProviders({ children }) {
        return (_jsx(QueryClientProvider, { client: testQueryClient, children: _jsx(MemoryRouter, { initialEntries: [initialRoute], children: children }) }));
    }
    return render(ui, { wrapper: AllTheProviders, ...renderOptions });
}
export * from '@testing-library/react';
//# sourceMappingURL=utils.js.map
import React from 'react';
import { RenderOptions, RenderResult } from '@testing-library/react';
interface RenderWithProvidersOptions extends Omit<RenderOptions, 'wrapper'> {
    initialRoute?: string;
}
export declare function renderWithProviders(ui: React.ReactElement, options?: RenderWithProvidersOptions): RenderResult;
export * from '@testing-library/react';
//# sourceMappingURL=utils.d.ts.map
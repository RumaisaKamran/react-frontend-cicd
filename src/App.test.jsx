import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('React Frontend Application', () => {
    it('renders the application heading', () => {
        render(<App />);
        expect(
            screen.getByText('React Frontend Application')
        ).toBeInTheDocument();
    });

    it('displays the running application status', () => {
        render(<App />);
        expect(
            screen.getByText('Application Status: Running')
        ).toBeInTheDocument();
    });
});

import {describe, it, expect, vi, beforeEach} from 'vitest';
import {render, screen, fireEvent} from '@testing-library/react';
import {ProfileSettings} from '../../../components/settings/ProfileSettings';
import {profileRegistry, DEFAULT_PROFILES, DEFAULT_POLICY, DEFAULT_MATCH_DISPLAY_EXPERIMENT} from '@notention/core/ui/profile';
import {strategyRegistry} from '@notention/core/ui/strategy';
import {StrategyProvider} from '../../../hooks/useStrategyResolver';
import {SettingsProvider} from '../../../components/contexts/SettingsContext';

// Mock the strategy resolver hook
vi.mock('../hooks/useStrategyResolver', async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...(actual as any),
        useStrategy: () => ({
            getActiveProfile: () => profileRegistry.getProfile('default'),
            setActiveProfile: vi.fn(),
            setOverride: vi.fn(),
            removeOverride: vi.fn(),
            setManualMode: vi.fn(),
            userId: 'test-user',
            isManualMode: false,
            activeProfileId: 'default',
            overrides: {},
        }),
    };
});

const TestWrapper = ({children}: {children: React.ReactNode}) => (
    <SettingsProvider>
        <StrategyProvider>
            {children}
        </StrategyProvider>
    </SettingsProvider>
);

describe('ProfileSettings', () => {
    beforeEach(() => {
        // Reset registry
        profileRegistry.reset();
    });

    it('renders profile settings panel', () => {
        render(
            <TestWrapper>
                <ProfileSettings />
            </TestWrapper>
        );

        expect(screen.getByRole('heading', {name: 'Profile and strategy'})).toBeInTheDocument();
        expect(screen.getByText('Manual profile selection')).toBeInTheDocument();
        expect(screen.getByText('Active profile')).toBeInTheDocument();
    });

    it('shows available profiles', () => {
        render(
            <TestWrapper>
                <ProfileSettings />
            </TestWrapper>
        );

        expect(screen.getByText('Default')).toBeInTheDocument();
        expect(screen.getByText('Compact')).toBeInTheDocument();
        expect(screen.getByText('Guided')).toBeInTheDocument();
        expect(screen.getByText('Accessible')).toBeInTheDocument();
    });

    it('shows strategy overrides section', () => {
        render(
            <TestWrapper>
                <ProfileSettings />
            </TestWrapper>
        );

        expect(screen.getByText('Strategy overrides')).toBeInTheDocument();
    });

    it('labels strategy overrides inert and disables their controls (#52)', () => {
        render(
            <TestWrapper>
                <ProfileSettings />
            </TestWrapper>
        );

        expect(screen.getByTestId('strategy-overrides-inert-note')).toHaveTextContent('no shipped surface reads');
        fireEvent.click(screen.getByText('Strategy overrides'));
        const seamSelect = screen.getAllByRole('combobox').find(
            (el) => el.querySelector('option[value="capture"]') !== null,
        );
        expect(seamSelect, 'add-override seam select').toBeTruthy();
        expect(seamSelect).toBeDisabled();
    });

    it('shows available profiles in details', () => {
        render(
            <TestWrapper>
                <ProfileSettings />
            </TestWrapper>
        );

        // Click details
        fireEvent.click(screen.getByText('Available Profiles'));
        
        expect(screen.getByText('Default')).toBeInTheDocument();
        expect(screen.getByText('Compact')).toBeInTheDocument();
    });
});
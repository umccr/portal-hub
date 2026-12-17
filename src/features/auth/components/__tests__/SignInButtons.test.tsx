// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SignInButtons } from '../SignInButtons';

afterEach(cleanup);

describe('SignInButtons', () => {
  it('shows one button per configured provider, each signing in with its provider', async () => {
    const onSignIn = vi.fn();
    render(
      <SignInButtons providers={['AAFTest', 'Google']} isLoading={false} onSignIn={onSignIn} />
    );

    const buttons = screen.getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual([
      'Sign in with AAF (test)',
      'Sign in with Google',
    ]);

    await userEvent.click(screen.getByRole('button', { name: 'Sign in with AAF (test)' }));
    expect(onSignIn).toHaveBeenLastCalledWith('AAFTest');

    await userEvent.click(screen.getByRole('button', { name: 'Sign in with Google' }));
    expect(onSignIn).toHaveBeenLastCalledWith('Google');
  });

  it('labels an unknown provider by name', () => {
    render(<SignInButtons providers={['AAF', 'Okta']} isLoading={false} onSignIn={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Sign in with AAF' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sign in with Okta' })).toBeTruthy();
  });

  it("shows one plain button for Cognito's chooser when no provider is configured", async () => {
    const onSignIn = vi.fn();
    render(<SignInButtons providers={[]} isLoading={false} onSignIn={onSignIn} />);

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(1);
    expect(buttons[0].textContent).toBe('Sign in');

    await userEvent.click(buttons[0]);
    expect(onSignIn).toHaveBeenCalledWith(undefined);
  });

  it('disables every button while redirecting, marking the one pressed', async () => {
    const onSignIn = vi.fn();
    const { rerender } = render(
      <SignInButtons providers={['AAFTest', 'Google']} isLoading={false} onSignIn={onSignIn} />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Sign in with Google' }));

    rerender(<SignInButtons providers={['AAFTest', 'Google']} isLoading onSignIn={onSignIn} />);

    const buttons = screen.getAllByRole<HTMLButtonElement>('button');
    expect(buttons.every((b) => b.disabled)).toBe(true);
    expect(buttons.map((b) => b.textContent)).toEqual(['Sign in with AAF (test)', 'Redirecting…']);
  });
});

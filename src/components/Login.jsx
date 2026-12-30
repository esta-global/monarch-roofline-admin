import { useState } from 'react';
import { login } from '../api';
import Icon from './Icon';

export default function Login({ onLogin }) {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const { email, password } = Object.fromEntries(
      new FormData(event.currentTarget),
    );
    setIsLoading(true);
    setError('');
    try {
      const token = await login(email, password);
      localStorage.setItem('token', token);
      onLogin(token);
    } catch (error) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-purple-dark p-4">
      <div className="glow -bottom-40 -left-32 h-[420px] w-[560px] bg-gold/40" />
      <div className="glow -top-40 -right-32 h-[420px] w-[520px] bg-purple/80" />

      <form
        onSubmit={handleSubmit}
        className="relative flex w-full max-w-md flex-col gap-5 rounded-[28px] bg-white p-8 shadow-2xl sm:p-10"
      >
        <img
          src="/monarch-roofline-logo.webp"
          alt="Monarch Roofline"
          className="h-10 self-start"
        />
        <div className="flex flex-col gap-1">
          <h1 className="m-0 text-[28px] font-extrabold tracking-tight">
            Welcome back
          </h1>
          <p className="m-0 text-[15px] text-muted">
            Log in to manage your website content.
          </p>
        </div>

        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Email
          <input name="email" type="email" className="input" required />
        </label>
        <div className="flex flex-col gap-1.5 text-sm font-semibold">
          <label htmlFor="password">Password</label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              className="input pr-12 [&::-ms-reveal]:hidden"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 grid w-12 cursor-pointer place-items-center rounded-xl text-muted hover:text-purple"
            >
              <Icon name={showPassword ? 'eyeOff' : 'eye'} />
            </button>
          </div>
        </div>

        {error && (
          <p className="m-0 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
            <Icon name="alert" size={16} />
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="button mt-1 bg-purple py-3.5 text-white"
        >
          {isLoading ? 'Logging in...' : 'Log in'}
          <Icon name="arrow" size={16} />
        </button>
      </form>
    </div>
  );
}

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const RegisterPage: React.FC = () => {
  const { register, navigate } = useAuth();
  const navigateTo = useNavigate();
  const { resolvedTheme } = useTheme();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');

  const { formState: { errors } } = useForm<{
    name: string;
    email: string;
    password: string;
    passwordConfirm: string;
  }>();

  const validate = () => {
    if (name.trim().length < 3) errors.name = { type: 'validate', message: 'Name must be at least 3 characters' };
    if (!email || !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email)) errors.email = { type: 'validate', message: 'Invalid email' };
    if (password.length < 6) errors.password = { type: 'validate', message: 'Password must be at least 6 characters' };
    if (password !== passwordConfirm) errors.passwordConfirm = { type: 'validate', message: 'Passwords do not match' };
  } else {
    setErrors({});
  }

  const onSubmit = async (data: any) => {
    try {
      await register(data.name, data.email, data.password);
      navigateTo('/dashboard');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Registration failed';
      setError(message as any);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center bg-gray-50 ${resolvedTheme === 'dark' ? 'bg-gray-900' : ''} p-4" role="presentation">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-gray-900 p-8 rounded-xl shadow-xl">
        <div className="text-center">
          <div>
            <h2 className="mt-6 text-center text-3xl font-bold text-primary-600 dark:text-white">
              Create an account
            </h2>
          </div>

          <div className="mt-6 sm:mt-0">
            <div className="rounded-md shadow-sm">
              <div className="px-4 py-3 bg-gray-50">
                <div className="border border-t border-gray-200 rounded-t rounded-r rounded-b rounded-l">
                  <a href="#" className="block px-4 py-2 text-sm font-medium text-gray-900 hover:text-gray-100">
                    Sign in if you already have an account
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8">
            <div className="rounded-md bg-primary-100 px-6 py-3 text-base font-medium text-primary-900 rounded-lg">
              Sign up
            </div>
          </div>

          <div className="mt-8">
            <form className="space-y-4 flex flex-col" onSubmit={handleSubmit(onSubmit)}>
              <div>
                <label htmlFor="name" className="block text-base font-medium text-gray-700 dark:text-gray-300">
                  Full Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="John Doe"
                  {...register('name', { required: true })}
                  className="mt-1 block w-full rounded-md bg-white dark:bg-gray-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:border-darkgray-300 dark:bg-darkgray rounded-md p-2.5 text-base text-gray-900 dark:text-white dark:bg-darkgray dark:border-darkgray dark:h-full px-3.5"
                  required
                />
                {name && <p className="text-red-500 text-xs dark:text-red-500">{name && errors.name}</p>}
              </div>

              <div>
                <label htmlFor="email" className="block text-base font-medium text-gray-700 dark:text-gray-300">
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="john@example.com"
                  placeholder="Email"
                  {...register('email', { required: true })}
                  className="mt-1 block w-full rounded-md bg-white dark:bg-gray-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:bg-gray-200 dark:border-indigo-500 dark:bg-darkgray focus:ring-navy-500 dark:border-darknavy focus:z-10 sm:text-base px-2.5 py-2.5 text-base text-gray-900 dark:text-white dark:bg-darkgray"
                  required
                />
                {email && <p className="text-red-500 text-xs dark:text-red-500">{name && errors.email}</p>}
              </div>

              <div>
                <label htmlFor="password" className="block text-base font-medium text-gray-700 dark:text-gray-300">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  {...register('password', { required: true })}
                  className="mt-1 block w-full rounded-md bg-white dark:bg-gray-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:border-indigo-500 dark:bg-darkgray dark:border-indigo-500 dark:text-white text-base text-gray-900 dark:bg-darkgray"
                  {...register('name', { required: true })}
                  required
                />
                {password && <p className="text-red-500 text-xs dark:text-red-500">{errors.password}</p>}
              </div>

              <div className="mt-2">
                <label htmlFor="passwordConfirm" className="block text-base font-medium text-gray-700 dark:text-gray-300">
                  Confirm Password
                </label>
                <input
                  id="passwordConfirm"
                  name="passwordConfirm"
                  type="password"
                  placeholder="Confirm password"
                  {...register('passwordConfirm', { required: true })}
                  className="mt-1 block w-full rounded-md bg-white dark:bg-gray-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:border-indigo-500 dark:border-darkgray dark:bg-darkgray text-base text-gray-900 dark:bg-darkgray"
                  {...register('passwordConfirm', { required: true })}
                />
                {passwordConfirm && <p className="text-red-500 text-xs dark:text-red-500">{errors.passwordConfirm}</p>}
              </div>

              <div className="flex items-start">
                <input className="mt-3 h-6 w-4" type="checkbox" defaultChecked={false} id="agree" />
                <label htmlFor="agree" className="block ml-2 text-base font-normal text-gray-600 dark:text-gray-400">
                  I agree to the <a href="#" className="text-primary-600 hover:text-primary-700 dark:text-primary-600 dark:text-primary-700">terms of service</label>
                </label>
              </div>

              {name && <p className="mt-1 text-sm text-red-500 dark:text-red-600">{name && errors.name}</p>}
              {email && <p className="text-red-500 text-xs dark:text-red-500">{name && errors.email}</p>}
              {password && <p className="text-red-500 text-xs dark:text-red-500">{password && errors.password}</p>}
              {passwordConfirm && <p className="text-red-500 text-xs dark:text-red-500">{passwordConfirm && errors.passwordConfirm}</p>}

              {error && <p className="text-red-500 text-sm mt-4">{error}</p>}

              <button
                type="submit"
                disabled={isLoading}
                className="mt-4 group relative w-full py-2 px-4 border border-transparent text-sm font-medium rounded-md hover:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-shadow-2 focus:ring-indigo-500 disabled:opacity-50 dark:bg-indigo-600"
              >
                {isLoading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
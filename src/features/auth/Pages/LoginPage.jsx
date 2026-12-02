
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';

import {
  Building2,
  Eye,
  EyeOff,
  LockKeyhole,
  UserRound,
  ShieldCheck,
} from 'lucide-react';

import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';

import useLogin from '../hooks/useLogin';

const LoginPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const login = useLogin();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    setNotice('');

    login.mutate(
      { username, password },
      {
        onSuccess: (data) => {
          queryClient.setQueryData(
            ['auth', 'me'],
            data.user
          );

          navigate('/');
        },

        onError: (error) => {
          const message = error.response?.data?.message;

          setNotice(
            Array.isArray(message)
              ? message.join(', ')
              : message || 'Unable to sign in. Please try again.'
          );
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-background flex">

      {/* Welcome Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden
        bg-accent text-white p-12 xl:p-16 flex-col justify-between">

        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute -top-32 -right-32 w-96 h-96
            rounded-full border-[40px] border-white" />
          <div className="absolute -bottom-40 -left-20 w-[500px] h-[500px]
            rounded-full border-[50px] border-white" />
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-white/15
            flex items-center justify-center">
            <Building2 size={24} />
          </div>

          <div>
            <h1 className="font-semibold text-lg">
              Business Management
            </h1>
            <p className="text-xs text-white/70">
              Enterprise workspace
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg">
          <div className="mb-6 inline-flex items-center gap-2
            rounded-full border border-white/20 bg-white/10
            px-3 py-1.5 text-xs text-white/90">
            <ShieldCheck size={15} />
            Secure business access
          </div>

          <h2 className="text-4xl xl:text-5xl font-semibold
            leading-tight tracking-tight">
            Manage your business with clarity.
          </h2>

          <p className="mt-6 text-base leading-7 text-white/75">
            Access your business operations, manage your accounts,
            track products, and keep everything organized in one place.
          </p>
        </div>

        <div className="relative z-10 text-xs text-white/60">
          © {new Date().getFullYear()} Business Management System
        </div>
      </div>

      {/* Login Section */}
      <div className="flex-1 flex items-center justify-center
        px-5 py-10 sm:px-8">

        <div className="w-full max-w-md">

          {/* Mobile Brand */}
          <div className="flex lg:hidden items-center gap-3 mb-10">
            <div className="h-11 w-11 rounded-xl bg-accent
              text-white flex items-center justify-center">
              <Building2 size={23} />
            </div>

            <div>
              <h1 className="font-semibold text-primary">
                Business Management
              </h1>
              <p className="text-xs text-muted">
                Enterprise workspace
              </p>
            </div>
          </div>

          <div className="mb-7">
            <p className="text-sm font-medium text-accent mb-2">
              Welcome back
            </p>

            <h2 className="text-3xl font-semibold tracking-tight
              text-primary">
              Sign in to your account
            </h2>

            <p className="mt-2 text-sm text-secondary">
              Enter your credentials to access your workspace.
            </p>
          </div>

          <Card className="shadow-md">
            <form onSubmit={handleSubmit} className="space-y-5">

              <div>
                <label className="block text-sm font-medium
                  text-primary mb-2">
                  Username
                </label>

                <Input
                  leftIcon={UserRound}
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setNotice('');
                  }}
                  autoComplete="username"
                  required
                  disabled={login.isPending}
                />
              </div>

              <div>
                <label className="block text-sm font-medium
                  text-primary mb-2">
                  Password
                </label>

                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    leftIcon={LockKeyhole}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setNotice('');
                    }}
                    autoComplete="current-password"
                    className="pr-11"
                    required
                    disabled={login.isPending}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={login.isPending}
                    className="absolute right-3 top-1/2
                      -translate-y-1/2 text-muted
                      hover:text-primary transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword
                      ? <EyeOff size={17} />
                      : <Eye size={17} />
                    }
                  </button>
                </div>
              </div>

              {notice && (
                <p role="alert" className="text-sm text-danger">
                  {notice}
                </p>
              )}

              <Button
                type="submit"
                className="w-full h-11"
                loading={login.isPending}
                disabled={login.isPending}
              >
                Sign In
              </Button>

            </form>
          </Card>

          <div className="mt-6 flex items-center justify-center
            gap-2 text-xs text-muted">
            <ShieldCheck size={15} />
            Your business workspace is protected.
          </div>

          <p className="mt-10 text-center text-xs text-muted">
            © {new Date().getFullYear()} Business Management System
          </p>

        </div>
      </div>
    </div>
  );
};

export default LoginPage;

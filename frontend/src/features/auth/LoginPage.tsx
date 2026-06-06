import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/useAuth';

// Hardcoded Keycloak URL for reliability - matches docker-compose and .env
const KEYCLOAK_URL = 'http://localhost:8080';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const params = new URLSearchParams({
        grant_type: 'password',
        client_id: 'api-client',
        username: email,
        password: password,
      });

      const keycloakTokenUrl = `${KEYCLOAK_URL}/realms/spring-boot/protocol/openid-connect/token`;
      console.log('Attempting login with URL:', keycloakTokenUrl);

      const response = await fetch(
        keycloakTokenUrl,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params.toString(),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error_description || 'Invalid email or password');
      }

      const data = await response.json();
      login(data.access_token);
      navigate('/persons');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to login';
      console.error('Login failed!', {
        error: err,
        message: errorMessage,
        keycloakUrl: KEYCLOAK_URL,
        attemptedUrl: `${KEYCLOAK_URL}/realms/spring-boot/protocol/openid-connect/token`,
        expectedKeycloakPort: 8080,
      });
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 to-primary-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="flex justify-center mb-6">
            <div className="w-12 h-12 rounded-lg bg-primary-600 flex items-center justify-center text-white font-bold">
              PA
            </div>
          </div>

          <h1 className="text-2xl font-bold text-center text-slate-900 mb-2">Person API</h1>
          <p className="text-center text-slate-600 mb-6">Sign in to your account</p>

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none disabled:bg-slate-50 disabled:cursor-not-allowed"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none disabled:bg-slate-50 disabled:cursor-not-allowed"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full px-4 py-2 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors disabled:bg-primary-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading && <span className="inline-block h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="text-center text-slate-600 text-sm mt-6">
            Demo credentials:
            <br />
            Email: <code className="font-mono text-xs bg-slate-100 px-2 py-1 rounded">user@example.com</code>
            <br />
            Password: <code className="font-mono text-xs bg-slate-100 px-2 py-1 rounded">password</code>
          </p>
        </div>
      </div>
    </div>
  );
};

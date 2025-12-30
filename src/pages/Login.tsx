import React, { useState } from 'react';
import { requestLoginOtp, verifyLoginOtp } from '../utils/authApi';
import OtpInput from '../components/auth/OtpInput';
import { useNavigate, Link } from 'react-router-dom';
import { useAppDispatch } from '../store/hooks';
import { setTenantId } from '../store/onboardingSlice';
import PreviewChat from '../components/PreviewChat'; // Import the new PreviewChat component

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [stage, setStage] = useState<'email' | 'otp'>('email');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const requestOtp = async () => {
    setError(null);
    if (!email) { setError('Please enter your work email'); return; }
    setLoading(true);
    try {
      await requestLoginOtp(email);
      setStage('otp');
    } catch (e: any) {
      setError(e?.message || 'Failed to request OTP');
    } finally { setLoading(false); }
  };

  const verifyOtp = async () => {
    setError(null);
    if (otp.length < 4) { setError('Enter the 4-digit OTP'); return; }
    setLoading(true);
    try {
      const res = await verifyLoginOtp(email, otp);
      // Expecting response with tokens as provided by backend
      const { access_token, id_token, refresh_token, expires_in } = res || {};
      if (access_token) {
        sessionStorage.setItem('access_token', access_token);
        if (id_token) sessionStorage.setItem('id_token', id_token);
        if (refresh_token) sessionStorage.setItem('refresh_token', refresh_token);
        if (expires_in) {
          const expiresAt = Date.now() + Number(expires_in) * 1000;
          sessionStorage.setItem('expires_at', String(expiresAt));
        }
        sessionStorage.setItem('isLoggedin', 'true');
      } else {
        // Fallback: mark logged in if token is not returned for any reason
        sessionStorage.setItem('isLoggedin', 'true');
      }

      // ADD THIS - Store email for RBAC checks
      localStorage.setItem('userEmail', email);

      // Get tenant_id using email
      try {
        const tenantResponse = await fetch(`https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/onboard/tenant/${email}`);
        if (tenantResponse.ok) {
          const tenantData = await tenantResponse.json();
          if (tenantData.tenant_id) {
            localStorage.setItem('shoptimism_tenant_id', tenantData.tenant_id);
            dispatch(setTenantId(tenantData.tenant_id));
            console.log('Tenant ID retrieved and stored:', tenantData.tenant_id);
            console.log('Redux dispatch completed');
            
            // Add a small delay to ensure Redux state is updated before navigation
            setTimeout(() => {
              navigate('/app');
            }, 150);
            return; // Exit early to prevent the navigate below
          }
        } else {
          console.warn('Could not retrieve tenant_id for email:', email);
        }
      } catch (tenantError) {
        console.error('Failed to get tenant_id:', tenantError);
      }

      navigate('/app');
    } catch (e: any) {
      setError(e?.message || 'Failed to verify OTP');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2">
      {/* Left: form */}
      <div className="flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-[#4d7c0f]">Shoptimism</h1>
            <p className="mt-2 text-gray-700">Login to your account</p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded border border-red-200 bg-red-50 text-red-700 text-sm">{error}</div>
          )}

          {stage === 'email' ? (
            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-700">Enter work email</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#4d7c0f]"
              />
              <button
                onClick={requestOtp}
                disabled={loading}
                className={`w-full py-3 rounded-lg text-white ${loading ? 'bg-gray-400' : 'bg-[#4d7c0f] hover:bg-[#3f6212]'} `}
              >
                {loading ? 'Sending...' : 'Login with email'}
              </button>
              <div className="text-sm text-center">
                Don't have an account? <Link to="/signup" className="text-[#4d7c0f] hover:underline">Sign up</Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-center">OTP Verification</h2>
                <p className="text-center text-sm text-gray-500">Enter the OTP sent to your email</p>
              </div>
              <div className="flex justify-center">
                <OtpInput value={otp} onChange={setOtp} />
              </div>
              <button
                onClick={verifyOtp}
                disabled={loading}
                className={`w-full py-3 rounded-lg text-white ${loading ? 'bg-gray-400' : 'bg-[#4d7c0f] hover:bg-[#3f6212]'} `}
              >
                {loading ? 'Verifying...' : 'Verify & Proceed'}
              </button>
              <button
                type="button"
                onClick={() => setStage('email')}
                className="w-full py-2 text-sm text-gray-600 hover:underline"
              >
                Change email
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Right: testimonial preview */}
      <div className="hidden md:block bg-[#e9dccd] p-12">
        <div className="max-w-md mt-16">
          <div className="text-yellow-500 text-2xl">★★★★★</div>
          <p className="mt-4 text-gray-800">
            As the owner of a natural skincare brand, Shoptimism has been a total game changer. The AI quiz helps customers
            find their perfect routine in seconds, and the chatbot handles questions like a pro. It's like having an extra team
            member who never sleeps!
          </p>
          <p className="mt-4 text-gray-700">- Ira J</p>
          <div className="mt-8 bg-white rounded-xl shadow p-6">
            <PreviewChat />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

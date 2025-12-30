import React, { useState } from 'react';
import { requestSignupOtp, verifySignupOtp } from '../utils/authApi';
import OtpInput from '../components/auth/OtpInput';
import { useNavigate, Link } from 'react-router-dom';
import { useAppDispatch } from '../store/hooks';
import { setSignupEmail } from '../store/onboardingSlice';
import PreviewChat from '../components/PreviewChat'; // Import the PreviewChat component


const Signup: React.FC = () => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [stage, setStage] = useState<'email' | 'otp'>('email');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();


  const validateEmail = (email: string): boolean => {
    const trimmedEmail = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return trimmedEmail.length > 0 && emailRegex.test(trimmedEmail);
  };


  const requestOtp = async () => {
    setError(null);
    
    const trimmedEmail = email.trim();
    if (!trimmedEmail) { 
      setError('Please enter your work email'); 
      return; 
    }
    
    if (!validateEmail(trimmedEmail)) {
      setError('Please enter a valid email address');
      return;
    }


    if (trimmedEmail !== email) {
      setEmail(trimmedEmail);
    }


    setLoading(true);
    try {
      await requestSignupOtp(trimmedEmail);
      setStage('otp');
    } catch (e: any) {
      setError(e?.message || 'Failed to request OTP');
    } finally { 
      setLoading(false); 
    }
  };


  const verifyOtp = async () => {
    setError(null);
    if (otp.length < 4) { 
      setError('Enter the 4-digit OTP'); 
      return; 
    }


    setLoading(true);
    try {
      const trimmedEmail = email.trim();
      await verifySignupOtp(trimmedEmail, otp);
      
      // Store in Redux
      console.log('✅ OTP verified, storing email in Redux:', trimmedEmail);
      dispatch(setSignupEmail(trimmedEmail));
      
      // Store in localStorage for DashboardLayout to access
      localStorage.setItem('userEmail', trimmedEmail);
      
      sessionStorage.setItem('isLoggedin', 'true');
      sessionStorage.setItem('business_email', trimmedEmail);
      
      navigate('/welcome');
    } catch (e: any) {
      setError(e?.message || 'Failed to verify OTP');
    } finally { 
      setLoading(false); 
    }
  };


  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    if (error) setError(null);
  };


  const handleEmailBlur = () => {
    const trimmedEmail = email.trim();
    if (trimmedEmail !== email) setEmail(trimmedEmail);
  };


  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2">
      <div className="flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-[#4d7c0f]">Shoptimism</h1>
            <p className="mt-2 text-gray-700">Sign up to start your free trial</p>
            <p className="text-sm text-gray-500">Try Shoptimism free. Cancel anytime.</p>
          </div>


          {error && (
            <div className="mb-4 p-3 rounded border border-red-200 bg-red-50 text-red-700 text-sm">
              {error}
            </div>
          )}


          {stage === 'email' ? (
            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-700">Enter work email</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={handleEmailChange}
                onBlur={handleEmailBlur}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#4d7c0f]"
                autoComplete="email"
              />
              <button
                onClick={requestOtp}
                disabled={loading || !email.trim()}
                className={`w-full py-3 rounded-lg text-white ${
                  loading || !email.trim()
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-[#4d7c0f] hover:bg-[#3f6212]'
                }`}
              >
                {loading ? 'Sending...' : 'Sign up with email'}
              </button>
              <div className="text-sm text-center">
                Already have an account? <Link to="/login" className="text-[#4d7c0f] hover:underline">Log in</Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-center">OTP Verification</h2>
                <p className="text-center text-sm text-gray-500">Enter the OTP sent to {email.trim()}</p>
              </div>
              <div className="flex justify-center">
                <OtpInput value={otp} onChange={setOtp} />
              </div>
              <button
                onClick={verifyOtp}
                disabled={loading || otp.length < 4}
                className={`w-full py-3 rounded-lg text-white ${
                  loading || otp.length < 4
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-[#4d7c0f] hover:bg-[#3f6212]'
                }`}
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

export default Signup;

import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen bg-stone-50 flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-white border border-zinc-200 rounded-2xl shadow-sm p-7 sm:p-8">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-xl bg-teal-50 text-teal-700">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-zinc-900">Password Recovery</h1>
            <p className="text-sm text-zinc-500">AuraDesk access restoration</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-stone-50 border border-zinc-200 text-sm text-zinc-700 space-y-2 leading-relaxed">
          <p>
            For workspace security, password resets are verified by your AuraDesk Administrator.
          </p>
          <p>
            Please contact your workspace administrator with your registered email address and
            department to have your access restored.
          </p>
        </div>

        <Link
          to="/login"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-teal-600 hover:text-teal-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}

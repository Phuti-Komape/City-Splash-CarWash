import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2, Shield } from 'lucide-react';
import { verifyAdminUser } from '../lib/api';
import { supabase } from '../lib/supabase';
import { AdminUser } from '../types/database';

interface AdminGuardProps {
  children: (admin: AdminUser) => React.ReactNode;
}

export const AdminGuard: React.FC<AdminGuardProps> = ({ children }) => {
  const location = useLocation();
  const [checking, setChecking] = useState(true);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [unauthorizedReason, setUnauthorizedReason] = useState<string | null>(
    null
  );

  useEffect(() => {
    let active = true;

    const checkSessionAndRole = async () => {
      setChecking(true);
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error || !session?.user) {
          if (active) {
            setAdminUser(null);
            setUnauthorizedReason('Please sign in to access the MN WASHOUSE Admin Portal.');
            setChecking(false);
          }
          return;
        }

        const verified = await verifyAdminUser(session.user.id);
        if (!verified) {
          await supabase.auth.signOut();
          if (active) {
            setAdminUser(null);
            setUnauthorizedReason(
              'Unauthorized access. Your account does not have administrator privileges.'
            );
            setChecking(false);
          }
          return;
        }

        if (active) {
          setAdminUser(verified);
          setUnauthorizedReason(null);
          setChecking(false);
        }
      } catch {
        await supabase.auth.signOut();
        if (active) {
          setAdminUser(null);
          setUnauthorizedReason('Unauthorized access. Unable to verify admin session.');
          setChecking(false);
        }
      }
    };

    void checkSessionAndRole();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        if (active) {
          setAdminUser(null);
          setUnauthorizedReason('Your session has ended. Please sign in again.');
          setChecking(false);
        }
      } else {
        void checkSessionAndRole();
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen bg-[#06142E] text-white flex flex-col items-center justify-center p-6 gap-3">
        <div className="w-12 h-12 rounded-2xl bg-[#0B1F42] border border-[#00A8E8]/40 flex items-center justify-center">
          <Shield className="w-6 h-6 text-[#FFD100]" />
        </div>
        <div className="flex items-center gap-2 text-sm font-bold text-[#93C5FD]">
          <Loader2 className="w-4 h-4 animate-spin text-[#00A8E8]" />
          <span>Verifying administrator credentials...</span>
        </div>
      </div>
    );
  }

  if (!adminUser) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{
          from: location.pathname,
          error:
            unauthorizedReason ||
            'Unauthorized access. Please sign in with an authorized admin account.',
        }}
      />
    );
  }

  return <>{children(adminUser)}</>;
};

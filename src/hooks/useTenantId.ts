// hooks/useTenantId.ts
import { useAppSelector } from '../store/hooks';
import { useEffect, useState } from 'react';
import { useAppDispatch } from '../store/hooks';
import { setTenantId } from '../store/onboardingSlice';

export function useTenantId(): string | null {
  const dispatch = useAppDispatch();
  const reduxTenantId = useAppSelector((state) => state.onboarding.tenant_id);
  
  // Fix: Initialize with null instead of reduxTenantId which can be undefined
  const [tenantId, setTenantIdState] = useState<string | null>(reduxTenantId || null);

  useEffect(() => {
    // If Redux has the tenant_id, use it
    if (reduxTenantId) {
      setTenantIdState(reduxTenantId);
      return;
    }

    // If Redux doesn't have it, check localStorage
    if (typeof window !== 'undefined') {
      const storedTenantId = localStorage.getItem('shoptimism_tenant_id');
      if (storedTenantId) {
        console.log('🔄 Restoring tenant_id from localStorage:', storedTenantId);
        // Update Redux with the stored value
        dispatch(setTenantId(storedTenantId));
        setTenantIdState(storedTenantId);
      }
    }
  }, [reduxTenantId, dispatch]);

  return tenantId;
}

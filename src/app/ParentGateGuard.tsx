import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { buildParentGateUrl, isParentGateUnlocked } from './parentGate';

export function ParentGateGuard() {
  const { pathname, search } = useLocation();

  if (!isParentGateUnlocked()) {
    const target = `${pathname}${search}`;
    return <Navigate to={buildParentGateUrl(target)} replace />;
  }

  return <Outlet />;
}

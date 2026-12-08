import { useContext } from 'react';
import { InsuranceContext } from '../context/InsuranceContext';

export function useInsurance() {
  const ctx = useContext(InsuranceContext);
  if (!ctx) {
    throw new Error('useInsurance must be used within an InsuranceProvider');
  }
  return ctx;
}

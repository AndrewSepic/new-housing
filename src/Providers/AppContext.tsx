import { createContext, useState, useContext, useMemo } from 'react';
import type { ReactNode, Dispatch, SetStateAction } from 'react';
import type { MetroFeature } from '../UISidebar'

type AppContextValue = {
  year: string,
  setYear: Dispatch<SetStateAction<string>>,
  selectedFeature: MetroFeature | null,
  setSelectedFeature: Dispatch<SetStateAction<MetroFeature | null>>
};

export const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: {children: ReactNode}) {
  const [year, setYear] = useState('2022');
  const [selectedFeature, setSelectedFeature] = useState<MetroFeature | null>(null)
  
  const value = useMemo(() => ({ year, setYear, selectedFeature, setSelectedFeature }), [year, setYear, selectedFeature, setSelectedFeature]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
    const ctx = useContext(AppContext)
    if(!ctx) throw new Error('useAppContext must be used within <AppProvider>')
    return ctx
}


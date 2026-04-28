import React, { createContext, useContext } from 'react';
import { useHealthSimulator } from '../services/sensorSimulator';

const HealthContext = createContext(null);

export const HealthProvider = ({ children }) => {
  const simulator = useHealthSimulator();
  
  return (
    <HealthContext.Provider value={simulator}>
      {children}
    </HealthContext.Provider>
  );
};

export const useHealthContext = () => useContext(HealthContext);

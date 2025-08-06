import {createContext, useContext} from 'react';

export const UserContext = createContext();

export function useAppState() {
  return useContext(UserContext);
}

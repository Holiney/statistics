import { useEffect, useState } from 'react';
import { readJSON, writeJSON } from '../lib/utils';

/** useState, що зберігається в localStorage під ключем key */
export default function usePersistentState(key, initial) {
  const [value, setValue] = useState(() => readJSON(key, initial));
  useEffect(() => {
    writeJSON(key, value);
  }, [key, value]);
  return [value, setValue];
}

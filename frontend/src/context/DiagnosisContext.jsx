import { createContext, useContext, useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "fieldscope_diagnosis_state";
const DiagnosisContext = createContext(null);

function loadInitialState() {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : { preview: null, result: null };
  } catch {
    return { preview: null, result: null };
  }
}

// Lives above the router (see App.jsx), so switching tabs/pages never unmounts
// it and never clears the current diagnosis. Also mirrors to sessionStorage so
// a page refresh in the same tab doesn't lose it either - only an explicit
// "Clear" click does.
export function DiagnosisProvider({ children }) {
  const [state, setState] = useState(loadInitialState);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // sessionStorage may reject very large payloads (big base64 images) -
      // the in-memory state above still keeps things working for this tab.
    }
  }, [state]);

  const setDiagnosis = useCallback((preview, result) => {
    setState({ preview, result });
  }, []);

  const clear = useCallback(() => {
    setState({ preview: null, result: null });
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  return (
    <DiagnosisContext.Provider value={{ preview: state.preview, result: state.result, setDiagnosis, clear }}>
      {children}
    </DiagnosisContext.Provider>
  );
}

export function useDiagnosis() {
  const ctx = useContext(DiagnosisContext);
  if (!ctx) throw new Error("useDiagnosis must be used within DiagnosisProvider");
  return ctx;
}
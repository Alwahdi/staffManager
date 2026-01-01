import { createContext, useContext } from "react";

interface OrgSlugContextValue {
  orgSlug: string;
  buildPath: (path: string) => string;
}

const OrgSlugContext = createContext<OrgSlugContextValue | null>(null);

export function OrgSlugProvider({ 
  orgSlug, 
  children 
}: { 
  orgSlug: string; 
  children: React.ReactNode;
}) {
  const buildPath = (path: string) => {
    if (path === "/") {
      return `/${orgSlug}`;
    }
    return `/${orgSlug}${path}`;
  };

  return (
    <OrgSlugContext.Provider value={{ orgSlug, buildPath }}>
      {children}
    </OrgSlugContext.Provider>
  );
}

export function useOrgSlug() {
  const context = useContext(OrgSlugContext);
  if (!context) {
    throw new Error("useOrgSlug must be used within an OrgSlugProvider");
  }
  return context;
}

import { useEffect } from 'react';

export const useDocumentTitle = (title: string, baseTitle: string = "Novel Reader") => {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${baseTitle}` : baseTitle;
    document.title = fullTitle;
  }, [title, baseTitle]);
};

export default useDocumentTitle;

import { useSearchParams } from "react-router-dom";

export function useSearchQuery() {
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get('search') ?? '';

  const setSearchQuery = (query: string) => {
    if(query.trim()) {
      setSearchParams({search: query});
    } else {
      setSearchParams({});
    }
  };

  return {searchQuery, setSearchQuery};
}

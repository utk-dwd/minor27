import { useState, useEffect, useRef } from 'react';

interface SearchBarProps {
  onSelect: (lat: number, lng: number, name: string) => void;
}

interface Suggestion {
  lat: string;
  lon: string;
  display_name: string;
  boundingbox: string[];
}

export default function SearchBar({ onSelect }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.length < 3) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&countrycodes=IN&limit=5`,
        );
        const data = await res.json();
        setSuggestions(data);
        setOpen(true);
      } catch {
        setSuggestions([]);
      }
      setLoading(false);
    }, 400);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const handleSelect = (s: Suggestion) => {
    onSelect(parseFloat(s.lat), parseFloat(s.lon), s.display_name);
    setQuery(s.display_name.split(',')[0]);
    setOpen(false);
  };

  return (
    <div className="search-container">
      <div className="search-input-wrap">
        <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <input
          className="search-input"
          type="text"
          placeholder="Indore"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 200)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && suggestions.length > 0) {
              handleSelect(suggestions[0]);
            }
          }}
        />
        {loading && <div className="search-spinner" />}
      </div>
      {open && suggestions.length > 0 && (
        <ul className="search-dropdown">
          {suggestions.map((s, i) => (
            <li key={i} className="search-item" onMouseDown={() => handleSelect(s)}>
              <svg className="search-pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
                <circle cx="12" cy="9" r="2.5" />
              </svg>
              <span>{s.display_name}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

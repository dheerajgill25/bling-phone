import { useState, useRef } from 'react';
import { Contact } from '../types';


export const useSearchContacts = () => {
    const [searchLoading, setSearchLoading] = useState(false);
    const [filteredContacts, setFilteredContacts] = useState<Contact[]>([]);
    const [dropdownVisible, setDropdownVisible] = useState(false);
    const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const fetchSearchResults = async (term: string) => {
        try {
            setSearchLoading(true);
            setDropdownVisible(true);

            const url = `https://dashback.bling-test.xyz/crm/searchname?clientId=602&search=${encodeURIComponent(
                term,
            )}&combineCrm=false&agentCombineCrm=false&agentCombineIds=602`;

            const res = await fetch(url);
            if (!res.ok) throw new Error('Failed to search');
            const json = await res.json();

            const searchMap = json?.data?.search || {};
            const items: Contact[] = Object.entries(searchMap).flatMap(
                ([rawLabel, rawValue]: [string, any], idx: number) => {
                    const valueString =
                        typeof rawValue === 'string' ? rawValue : String(rawValue ?? '');
                    const numbers = valueString
                        .split(',')
                        .map(s => s.trim())
                        .filter(Boolean);
                    const label = (rawLabel || '').trim();

                    return numbers.map((num, i) => {
                        const phone = num.replace(/[^\d+]/g, '');
                        return {
                            id: `${idx}-${i}-${phone}`,
                            name: label ? `${label} - ${num}` : num,
                            imageUrl:
                                'https://storage.googleapis.com/tagjs-prod.appspot.com/v1/6VYy5QoRdp/mm15grva_expires_30_days.png',
                            phone,
                            label: label || undefined,
                        } as Contact;
                    });
                },
            );

            setFilteredContacts(items);
        } catch (e) {
            setFilteredContacts([]);
        } finally {
            setSearchLoading(false);
        }
    };

    const handleSearch = (query: string) => {
        if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);

        if (!query || !query.trim()) {
            setFilteredContacts([]);
            setDropdownVisible(false);
            return;
        }

        searchDebounceRef.current = setTimeout(() => {
            fetchSearchResults(query.trim());
        }, 350);
    };

    return {
        searchLoading,
        filteredContacts,
        dropdownVisible,
        setDropdownVisible,
        handleSearch,
        fetchSearchResults,
    };
};

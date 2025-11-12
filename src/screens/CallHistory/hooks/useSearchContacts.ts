import { useState, useRef } from 'react';
import { Contact } from '../types';
import { defaultUrl } from '../../../util/fetch';
import { useSelector } from 'react-redux';
import { State } from '../../../store/app';


export const useSearchContacts = () => {
    const [searchLoading, setSearchLoading] = useState(false);
    const [filteredContacts, setFilteredContacts] = useState<Contact[]>([]);
    const [dropdownVisible, setDropdownVisible] = useState(false);
    const userData = useSelector((state: State) => state.appUser.userData);
    const clientId = userData?.client?.id || userData?.clientId;
    const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const fetchSearchResults = async (term: string) => {
        try {
            setSearchLoading(true);
            setDropdownVisible(true);

            const url = `${defaultUrl}/crm/searchname?clientId=${clientId}&search=${encodeURIComponent(
                term,
            )}&combineCrm=false&agentCombineCrm=false&agentCombineIds=${userData?.agentId || userData?.client?.id}`;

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

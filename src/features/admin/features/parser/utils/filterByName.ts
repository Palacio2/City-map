export const filterByName = <T extends { name: string }>(items: T[], search: string): T[] => {
    const query = search.trim().toLowerCase();
    return query ? items.filter(item => item.name.toLowerCase().includes(query)) : items;
};

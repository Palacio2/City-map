import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import TablePagination from './TablePagination';

export interface Column<T extends object = Record<string, unknown>> {
    header: React.ReactNode;
    accessor?: keyof T;
    render?: (row: T) => React.ReactNode;
    className?: string;
    cellClassName?: string;
    /** On a phone the value stands under its name instead of beside it: for long text. */
    wide?: boolean;
}

interface DataTableProps<T extends object = Record<string, unknown>> {
    columns: Column<T>[];
    data: T[];
    emptyMessage: React.ReactNode;
    rowClassName?: (row: T) => string;
    /** Rows drawn at once; longer lists get page buttons. */
    pageSize?: number;
}

// The name of the value comes from data-label; a cell without a name holds the buttons of the row.
const PHONE_CELL = '@max-3xl:flex @max-3xl:w-full @max-3xl:px-0! @max-3xl:py-1.5 @max-3xl:before:content-[attr(data-label)] @max-3xl:before:shrink-0 @max-3xl:before:text-xs @max-3xl:before:font-semibold @max-3xl:before:text-textMuted';

/** A table on a wide screen; on a phone every row is a card that names its values. */
const DataTable = <T extends object>({ columns, data, emptyMessage, rowClassName, pageSize = 50 }: DataTableProps<T>) => {
    const { t } = useTranslation('db');
    const [selectedPage, setSelectedPage] = useState(1);
    const totalPages = Math.ceil(data.length / pageSize) || 1;
    // A filter can leave fewer pages than the one that is open.
    const page = Math.min(selectedPage, totalPages);
    const visibleRows = totalPages > 1 ? data.slice((page - 1) * pageSize, page * pageSize) : data;

    return (
        <div className="@container w-full overflow-x-auto bg-surface">
            <table className="w-full border-collapse text-sm text-left @max-3xl:block">
                <thead className="@max-3xl:hidden">
                    <tr className="bg-main/50 border-b border-border">
                        {columns.map((col, index) => (
                            <th
                                key={index}
                                className={`px-3 first:pl-4 last:pr-4 py-3 text-textMuted font-semibold text-xs whitespace-nowrap select-none ${col.className || ''}`}
                            >
                                {col.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-border @max-3xl:block">
                    {data.length === 0 ? (
                        <tr className="@max-3xl:block">
                            <td colSpan={columns.length} className="text-center py-12 px-4 text-textMuted @max-3xl:block">
                                {emptyMessage}
                            </td>
                        </tr>
                    ) : (
                        visibleRows.map((row, rowIndex) => {
                            const r = row as Record<string, unknown>;
                            const rowKey = (r.id as string | number | undefined) ||
                                           (r.district_id as string | number | undefined) ||
                                           (r.translation_key as string | number | undefined) ||
                                           rowIndex;
                            return (
                                <tr
                                    key={String(rowKey)}
                                    className={`transition-colors duration-150 hover:bg-hover/50 @max-3xl:block @max-3xl:px-4 @max-3xl:py-3 ${rowClassName ? rowClassName(row) : ''}`}
                                >
                                    {columns.map((col, colIndex) => (
                                        <td
                                            key={colIndex}
                                            data-label={typeof col.header === 'string' && col.header ? col.header : undefined}
                                            className={`px-3 first:pl-4 last:pr-4 py-3 align-middle text-textMain ${PHONE_CELL} ${col.wide ? '@max-3xl:flex-col @max-3xl:items-start @max-3xl:gap-1' : '@max-3xl:items-center @max-3xl:justify-between @max-3xl:gap-4'} ${col.cellClassName || ''}`}
                                        >
                                            {col.render ? col.render(row) : (col.accessor ? String(row[col.accessor]) : null)}
                                        </td>
                                    ))}
                                </tr>
                            );
                        })
                    )}
                </tbody>
            </table>
            <TablePagination page={page} totalPages={totalPages} onPageChange={setSelectedPage} t={t} />
        </div>
    );
};

export default React.memo(DataTable) as typeof DataTable;

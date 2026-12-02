import LoadingState from './LoadingState';
import EmptyState from './EmptyState';

const DataTable = ({
  columns = [],
  data = [],
  loading = false,
  emptyTitle = 'No records found',
  emptyDescription = 'There are no records to display.',
  rowKey = 'id',
  onRowClick,
}) => {
  if (loading) {
    return <LoadingState />;
  }

  if (!data.length) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[650px] border-collapse text-left">
        <thead>
          <tr className="border-b border-border bg-surface-secondary">
            {columns.map((column) => (
              <th
                key={column.key}
                className={`
                  px-5 py-3.5 text-xs font-semibold
                  uppercase tracking-wide text-secondary
                  ${column.className || ''}
                `}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {data.map((row, index) => (
            <tr
              key={row[rowKey] ?? index}
              onClick={() => onRowClick?.(row)}
              className={`
                border-b border-border last:border-0
                transition-colors
                ${onRowClick ? 'cursor-pointer hover:bg-surface-secondary' : ''}
              `}
            >
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={`
                    px-5 py-3.5 text-sm text-primary
                    ${column.cellClassName || ''}
                  `}
                >
                  {column.render
                    ? column.render(row)
                    : row[column.accessor || column.key] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
import { Children, cloneElement, createContext, useContext } from "react";

const HeadersContext = createContext([]);

// On md+ screens this is a normal table. On phones each row becomes a card and
// every cell shows its column header as a label (see Tr and Td).
export function Table({ headers, children }) {
  return (
    <HeadersContext.Provider value={headers}>
      <div className="md:overflow-x-auto">
        <table className="w-full text-left text-sm max-md:block md:min-w-[640px]">
          <thead className="max-md:hidden">
            <tr className="border-b border-black/10 text-xs uppercase tracking-wider text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
              {headers.map((header) => (
                <th key={header || "actions"} className="px-4 py-3 font-semibold">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5 dark:divide-neutral-800 max-md:block">
            {children}
          </tbody>
        </table>
      </div>
    </HeadersContext.Provider>
  );
}

// A table row. It hands each Td its column header so the phone layout can show it.
export function Tr({ className = "", children, ...rest }) {
  const headers = useContext(HeadersContext);

  const cells = Children.toArray(children).map((child, index) =>
    cloneElement(child, { label: headers[index] }),
  );

  return (
    <tr className={`max-md:block max-md:px-4 max-md:py-3 ${className}`} {...rest}>
      {cells}
    </tr>
  );
}

export function Td({ className = "", label = "", children }) {
  return (
    <td
      data-label={label}
      className={`px-4 py-3 align-top max-md:flex max-md:items-start max-md:justify-between max-md:gap-4 max-md:px-0 max-md:py-1.5 max-md:text-right max-md:before:shrink-0 max-md:before:text-left max-md:before:text-xs max-md:before:font-semibold max-md:before:uppercase max-md:before:tracking-wider max-md:before:text-neutral-500 max-md:before:content-[attr(data-label)] dark:max-md:before:text-neutral-400 ${className}`}
    >
      {children}
    </td>
  );
}

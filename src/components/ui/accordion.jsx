import { createContext, useContext, useState } from 'react';

const AccordionContext = createContext({});

export function Accordion({ children, className = '' }) {
  const [openItem, setOpenItem] = useState(null);
  return (
    <AccordionContext.Provider value={{ openItem, setOpenItem }}>
      <div className={className}>{children}</div>
    </AccordionContext.Provider>
  );
}

export function AccordionItem({ value, children, className = '' }) {
  return (
    <div data-value={value} className={className}>
      {children}
    </div>
  );
}

export function AccordionTrigger({ children, className = '' }) {
  const { openItem, setOpenItem } = useContext(AccordionContext);
  return (
    <button
      type="button"
      onClick={(e) => {
        const val = e.currentTarget.parentElement?.getAttribute('data-value');
        setOpenItem(openItem === val ? null : val);
      }}
      className={`w-full text-left font-medium py-3 flex justify-between items-center ${className}`}
    >
      {children}
    </button>
  );
}

export function AccordionContent({ children, className = '' }) {
  return <div className={`pb-4 text-sm ${className}`}>{children}</div>;
}

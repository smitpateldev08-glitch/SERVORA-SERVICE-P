import { useContext } from 'react';
import { ServiceContext } from '../context/ServiceContext';

export const CompareModal = () => {
  const { compareList, toggleCompare } = useContext(ServiceContext);

  if (compareList.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 shadow-lg">
      <h3 className="font-bold">Comparing ({compareList.length}/3)</h3>
      <div className="flex gap-4">
        {compareList.map(s => (
          <div key={s.id} className="border p-2">
            <p>{s.name}</p>
            <button onClick={() => toggleCompare(s)}>Remove</button>
          </div>
        ))}
      </div>
    </div>
  );
};
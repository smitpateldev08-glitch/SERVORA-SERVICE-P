import { useContext } from 'react';
import { ServiceContext } from '../context/ServiceContext';
import ServiceCard from '../components/ServiceCard';

const WishlistPage = () => {
  const { wishlist } = useContext(ServiceContext);

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold">Your Wishlist</h2>
      {wishlist.length === 0 ? <p>No items saved.</p> : (
        <div className="grid grid-cols-3 gap-4">
          {wishlist.map(s => <ServiceCard key={s.id} service={s} />)}
        </div>
      )}
    </div>
  );
};
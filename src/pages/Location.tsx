import { LocationSelector } from '../components/LocationSelector';
import { useNavigate } from 'react-router';

export const Location = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <LocationSelector onClose={() => navigate(-1)} />
    </div>
  );
};

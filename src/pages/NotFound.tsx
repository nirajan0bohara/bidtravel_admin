import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/UI/Button';
import { BriefcaseIcon } from '../components/UI/Icons';
import { Home } from 'lucide-react';

const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <BriefcaseIcon className="h-16 w-16 text-blue-600 mb-4" />
      <h1 className="text-6xl font-bold text-gray-900 dark:text-white">404</h1>
      <p className="text-2xl font-medium text-gray-600 dark:text-gray-400 mt-2">Page Not Found</p>
      <p className="text-gray-500 dark:text-gray-500 mt-4 text-center max-w-md">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/" className="mt-8">
        <Button
          variant="primary"
          leftIcon={<Home size={16} />}
        >
          Back to Home
        </Button>
      </Link>
    </div>
  );
};

export default NotFound;
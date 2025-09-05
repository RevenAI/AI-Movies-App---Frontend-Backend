import { Link } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/solid';

const SectionHeader = ({ title, link, linkText, showBackButton = false }) => {
  return (
    <div className="flex justify-between items-center mb-6">
      <div className="flex items-center space-x-4">
        {showBackButton && (
          <Link to="/" className="text-indigo-400 hover:text-indigo-300">
            <ArrowLeftIcon className="h-5 w-5" />
          </Link>
        )}
        <h2 className="text-2xl font-bold">{title}</h2>
      </div>
      {link && (
        <Link
          to={link}
          className="text-indigo-400 hover:text-indigo-300 font-medium"
        >
          {linkText}
        </Link>
      )}
    </div>
  );
};

export default SectionHeader;
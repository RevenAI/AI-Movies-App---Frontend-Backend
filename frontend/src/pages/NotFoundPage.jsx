//eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRightIcon } from '@heroicons/react/24/outline';

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="text-center max-w-2xl mx-auto"
      >
        <div className="relative">
          <motion.h1 
            className="text-9xl font-bold text-gray-200 tracking-wide"
            animate={{ 
              opacity: [0.8, 1, 0.8],
              scale: [1, 1.05, 1]
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            404
          </motion.h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">
                Page Not Found
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                Oops! The page you're looking for doesn't exist or has been moved.
              </p>
            </div>
          </div>
        </div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="mt-10"
        >
          <button
            onClick={() => navigate('/')}
            className="group relative flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 shadow-lg mx-auto transition-all duration-200"
          >
            Return Home
            <ArrowRightIcon className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-200" />
          </button>
        </motion.div>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-8 max-w-md mx-auto">
          {['Home', 'Movies', 'Favorites', 'About', 'Blog', 'Help'].map((link) => (
            <motion.div
              key={link}
              whileHover={{ scale: 1.05 }}
              className="text-sm font-medium text-blue-600 hover:text-blue-500 cursor-pointer"
              onClick={() => navigate(`/${link.toLowerCase()}`)}
            >
              {link}
            </motion.div>
          ))}
        </div>
      </motion.div>

      <motion.div 
        className="mt-16 text-center text-gray-400 text-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <p>Still lost? Try our <span className="text-blue-500 cursor-pointer">search</span></p>
      </motion.div>
    </div>
  );
};

export default NotFoundPage;
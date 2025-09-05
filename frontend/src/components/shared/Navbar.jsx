import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Bars3Icon,
  XMarkIcon,
  MagnifyingGlassIcon,
  UserCircleIcon,
  MoonIcon,
  SunIcon
} from '@heroicons/react/24/outline';

const Navbar = ({ user, onLogout, darkMode, toggleDarkMode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();
  const searchRef = useRef(null);
  const userMenuRef = useRef(null);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?query=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setSearchOpen(false);
    }
  };

  return (
    <nav className={`sticky top-0 z-50 ${darkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'} shadow-sm transition-colors duration-300`}>
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo and main nav items */}
          <div className="flex items-center space-x-4 md:space-x-8">
            {/* Mobile menu button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-label="Toggle menu"
            >
              {isOpen ? (
                <XMarkIcon className="h-6 w-6" />
              ) : (
                <Bars3Icon className="h-6 w-6" />
              )}
            </button>

            {/* Logo */}
            <Link 
              to="/" 
              className="flex items-center text-lg font-bold"
            >
              <span className={`${darkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>U-Movie</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex space-x-6">
              <NavLink to="/" darkMode={darkMode}>Home</NavLink>
              <NavLink to="/movies" darkMode={darkMode}>Movies</NavLink>
              {user && (
                <NavLink to="/profile" darkMode={darkMode}>Profile</NavLink>
              )}
            </div>
          </div>

          {/* Right side items */}
          <div className="flex items-center space-x-4">
            {/* Search button - mobile */}
            <button
              onClick={() => setSearchOpen(true)}
              className="md:hidden p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-label="Search"
            >
              <MagnifyingGlassIcon className="h-5 w-5" />
            </button>

            {/* Search - desktop */}
            <div className="hidden md:block relative" ref={searchRef}>
              <form onSubmit={handleSearch} className="relative">
                <input
                  type="text"
                  placeholder="Search movies..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`py-2 pl-4 pr-10 rounded-full text-sm ${darkMode ? 'bg-gray-800 text-white placeholder-gray-400' : 'bg-gray-100 text-gray-900 placeholder-gray-500'} focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 w-48 lg:w-64`}
                />
                <button
                  type="submit"
                  className={`absolute right-2 top-1/2 transform -translate-y-1/2 p-1 rounded-full ${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  <MagnifyingGlassIcon className="h-4 w-4" />
                </button>
              </form>
            </div>

            {/* Dark mode toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? (
                <SunIcon className="h-5 w-5 text-yellow-300" />
              ) : (
                <MoonIcon className="h-5 w-5 text-gray-700" />
              )}
            </button>

            {/* User area */}
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center space-x-1 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-full"
                  aria-label="User menu"
                >
                  <span className="hidden md:inline text-sm font-medium">
                    Hi, {user.username}
                  </span>
                  <div className={`p-1 rounded-full ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
                    <UserCircleIcon className="h-6 w-6" />
                  </div>
                </button>

                {/* User dropdown */}
                {userMenuOpen && (
                  <div className={`absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 ${darkMode ? 'bg-gray-800' : 'bg-white'} ring-1 ring-black ring-opacity-5 focus:outline-none transition-all duration-200 transform origin-top-right`}>
                    <Link
                      to="/profile"
                      className={`block px-4 py-2 text-sm ${darkMode ? 'text-gray-200 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'}`}
                      onClick={() => setUserMenuOpen(false)}
                    >
                      Your Profile
                    </Link>
                    <Link
                      to="/watchlists"
                      className={`block px-4 py-2 text-sm ${darkMode ? 'text-gray-200 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'}`}
                      onClick={() => setUserMenuOpen(false)}
                    >
                      Your Watchlists
                    </Link>
                    <button
                      onClick={() => {
                        onLogout();
                        setUserMenuOpen(false);
                      }}
                      className={`block w-full text-left px-4 py-2 text-sm ${darkMode ? 'text-gray-200 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'}`}
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden md:flex space-x-2">
                <Link
                  to="/login"
                  className={`px-3 py-1.5 text-sm rounded-md ${darkMode ? 'text-indigo-400 hover:text-indigo-300' : 'text-indigo-600 hover:text-indigo-700'} border ${darkMode ? 'border-indigo-400 hover:border-indigo-300' : 'border-indigo-600 hover:border-indigo-700'}`}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className={`px-3 py-1.5 text-sm rounded-md ${darkMode ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'}`}
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div className={`md:hidden ${darkMode ? 'bg-gray-800' : 'bg-white'} transition-all duration-300`}>
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              <MobileNavLink to="/" darkMode={darkMode} onClick={() => setIsOpen(false)}>
                Home
              </MobileNavLink>
              <MobileNavLink to="/movies" darkMode={darkMode} onClick={() => setIsOpen(false)}>
                Movies
              </MobileNavLink>
              {user && (
                <MobileNavLink to="/profile" darkMode={darkMode} onClick={() => setIsOpen(false)}>
                  Profile
                </MobileNavLink>
              )}
              {!user && (
                <>
                  <MobileNavLink to="/login" darkMode={darkMode} onClick={() => setIsOpen(false)}>
                    Login
                  </MobileNavLink>
                  <MobileNavLink to="/register" darkMode={darkMode} onClick={() => setIsOpen(false)}>
                    Register
                  </MobileNavLink>
                </>
              )}
            </div>
          </div>
        )}

        {/* Mobile search */}
        {searchOpen && (
          <div className={`md:hidden p-4 ${darkMode ? 'bg-gray-800' : 'bg-white'}`} ref={searchRef}>
            <form onSubmit={handleSearch} className="flex">
              <input
                type="text"
                placeholder="Search movies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`flex-1 py-2 px-4 rounded-l-full text-sm ${darkMode ? 'bg-gray-700 text-white placeholder-gray-400' : 'bg-gray-100 text-gray-900 placeholder-gray-500'} focus:outline-none`}
                autoFocus
              />
              <button
                type="submit"
                className={`px-4 py-2 rounded-r-full ${darkMode ? 'bg-indigo-600 text-white' : 'bg-indigo-600 text-white'}`}
              >
                <MagnifyingGlassIcon className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </div>
    </nav>
  );
};

// Reusable NavLink component for desktop
const NavLink = ({ to, children, darkMode }) => (
  <Link
    to={to}
    className={`px-3 py-2 rounded-md text-sm font-medium ${darkMode ? 'text-gray-300 hover:text-white hover:bg-gray-700' : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'} transition-colors duration-200`}
  >
    {children}
  </Link>
);

// Reusable NavLink component for mobile
const MobileNavLink = ({ to, children, darkMode, onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    className={`block px-3 py-2 rounded-md text-base font-medium ${darkMode ? 'text-gray-300 hover:text-white hover:bg-gray-700' : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'} transition-colors duration-200`}
  >
    {children}
  </Link>
);

export default Navbar;
import { useState, useEffect } from 'react';
import { ArrowUpIcon } from '@heroicons/react/24/solid';
import { 
  LinkedinIcon,
  GithubIcon,
  TwitterIcon,
  InstagramIcon
} from './SocialIcons';

const Footer = ({ darkMode = false }) => {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300); 
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      console.log('Subscribed:', email);
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <footer className={`${darkMode ? 'bg-gray-900' : 'bg-gray-800'} text-gray-300 pt-12 pb-6`}>
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Developer Section - Updated with your photo and X link */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white">Developer</h3>
            <div className="flex items-center space-x-3">
              <img 
                src="https://pbs.twimg.com/profile_images/1806146306395762688/L2-QclgV_400x400.jpg" 
                alt="Ibrahim T." 
                className="h-10 w-10 rounded-full object-cover border border-indigo-500"
              />
              <div>
                <p className="font-medium">Ibrahim T.</p>
                <p className="text-xs opacity-80">3MTT Cohort 3 | Full Stack Developer</p>
              </div>
            </div>
            <p className="text-sm">
              Specializing in Node.js, Express.js, React, and Python development.
            </p>
            <div className="flex space-x-3">
              <a 
                href="https://www.linkedin.com/in/ibrahim-t-369186252/" 
                target="_blank" 
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="hover:text-white transition-colors"
              >
                <LinkedinIcon className="h-5 w-5" />
              </a>
              <a 
                href="https://x.com/we_love_to_code" 
                target="_blank" 
                rel="noopener noreferrer"
                aria-label="Twitter/X"
                className="hover:text-white transition-colors"
              >
                <TwitterIcon className="h-5 w-5" />
              </a>
              <a 
                href="https://github.com/yourusername" 
                target="_blank" 
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="hover:text-white transition-colors"
              >
                <GithubIcon className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="/" className="hover:text-white transition-colors">Home</a></li>
              <li><a href="/movies" className="hover:text-white transition-colors">Movies</a></li>
              <li><a href="/trending" className="hover:text-white transition-colors">Trending</a></li>
              <li><a href="/about" className="hover:text-white transition-colors">About Project</a></li>
            </ul>
          </div>

          {/* Project Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white">3MTT Project</h3>
            <p className="text-sm">
              This project was developed as part of the 3 Million Technical Talent program by the Nigerian government.
            </p>
            <a 
              href="https://3mtt.nitda.gov.ng" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-indigo-400 hover:text-indigo-300 text-sm inline-flex items-center"
            >
              Visit 3MTT Website
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>

          {/* Newsletter */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white">Stay Updated</h3>
            {subscribed ? (
              <div className="p-2 text-sm text-green-400 bg-green-900/30 rounded">
                Thanks for subscribing!
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col space-y-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  required
                  className={`px-3 py-2 rounded text-sm ${darkMode ? 'bg-gray-700 text-white placeholder-gray-400' : 'bg-gray-600 text-white placeholder-gray-300'}`}
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-sm font-medium transition-colors"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom footer - Updated with X link */}
        <div className="border-t border-gray-700 pt-6 flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-6 mb-4 md:mb-0">
            <a 
              href="https://x.com/we_love_to_code" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-sm hover:text-white transition-colors flex items-center"
            >
              <TwitterIcon className="h-4 w-4 mr-1" />
              <span>Follow on X</span>
            </a>
            <a 
              href="https://www.linkedin.com/in/ibrahim-t-369186252/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-sm hover:text-white transition-colors flex items-center"
            >
              <LinkedinIcon className="h-4 w-4 mr-1" />
              <span>Connect on LinkedIn</span>
            </a>
            <a 
              href="https://github.com/yourusername" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-sm hover:text-white transition-colors flex items-center"
            >
              <GithubIcon className="h-4 w-4 mr-1" />
              <span>View on GitHub</span>
            </a>
          </div>
          
          <p className="text-sm">
            &copy; {new Date().getFullYear()} U-Movie | Developed by Ibrahim T. as 3MTT Capstone Project
          </p>
        </div>
      </div>

      {/* Back to top button */}
      <button
        onClick={scrollToTop}
        className={`fixed bottom-6 right-6 p-3 rounded-full ${darkMode ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-indigo-600 hover:bg-indigo-700'} text-white shadow-lg transition-all duration-300 ${showBackToTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
        aria-label="Back to top"
      >
        <ArrowUpIcon className="h-5 w-5" />
      </button>
    </footer>
  );
};

export default Footer;
import { Link } from "react-router-dom";
import {
  CheckSquare,
  UserRoundCog,
  User,
  LogOut,
  Heart,
  CheckCheck,
  Menu,
  LayoutGrid,
  X,
  Flag,
  ClipboardCheck,
  Globe,
  ChevronDown,
  BarChart3,
  Home,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../axios";
const Navbar = () => {
  const { isAuthenticated, logout, isAdmin, isModerator } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showCategoriesMenu, setShowCategoriesMenu] = useState(false);
  const [showAboutMenu, setShowAboutMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [showContactMenu, setShowContactMenu] = useState(false);
  const [isAdminView, setIsAdminView] = useState(
    window.location.pathname.startsWith("/admin")
  );
  const toggleProfileMenu = () => setShowProfileMenu(!showProfileMenu);
  const toggleCategoriesMenu = () => setShowCategoriesMenu(!showCategoriesMenu);
  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);

  useEffect(() => {
    if (showCategoriesMenu && categories.length === 0) {
      fetchCategories();
    }
  }, [showCategoriesMenu]);

  useEffect(() => {
    const handlePathChange = () => {
      setIsAdminView(window.location.pathname.startsWith("/admin"));
    };
    window.addEventListener("popstate", handlePathChange);
    return () => window.removeEventListener("popstate", handlePathChange);
  }, []);

  const fetchCategories = async () => {
    setLoadingCategories(true);
    try {
      const response = await api.get("/categories");
      setCategories(response.data.categories || []);
    } catch (err) {
      console.error("Failed to fetch categories", err);
    } finally {
      setLoadingCategories(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".categories-dropdown")) {
        setShowCategoriesMenu(false);
      }
      if (!event.target.closest(".profile-dropdown")) {
        setShowProfileMenu(false);
      }
      if (!event.target.closest(".about-dropdown")) {
        setShowAboutMenu(false);
      }
      if (!event.target.closest(".contact-dropdown")) {
        setShowContactMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="border-b border-gray-100 bg-white sticky top-0 z-50">
      <nav className="py-4 px-4 md:px-8">
        <div className="flex items-center justify-between max-w-screen-xl mx-auto">
          <div className="flex items-center gap-4 md:gap-8">
            <Link to={"/"}>
              <div className="flex items-center gap-2 md:gap-3">
                <div className="bg-purple-400 p-1 md:p-2 rounded-lg">
                  <CheckSquare className="text-white" size={16} />
                </div>
                <h2 className="text-xl md:text-2xl font-semibold text-gray-900">
                  AnyChecklist
                </h2>
              </div>
            </Link>

            {!isAdmin() && (
              <div className="hidden md:flex items-center space-x-6">
                <Link
                  to="/Home"
                  className="text-gray-600 hover:text-purple-400 transition-colors"
                >
                  Home
                </Link>

                {/* Categories Dropdown */}
                <div className="relative categories-dropdown">
                  <button
                    onClick={toggleCategoriesMenu}
                    className="flex items-center gap-1 text-gray-600 hover:text-purple-400 transition-colors"
                  >
                    Categories
                    <ChevronDown
                      size={16}
                      className={`transform transition-transform ${
                        showCategoriesMenu ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <div
                    className={`absolute top-full left-0 mt-2 w-60 bg-white rounded-md shadow-lg overflow-hidden transition-all duration-300 z-50 border border-gray-100 ${
                      showCategoriesMenu
                        ? "max-h-96 opacity-100"
                        : "max-h-0 opacity-0 pointer-events-none"
                    }`}
                  >
                    {loadingCategories ? (
                      <div className="px-4 py-3 text-sm text-gray-500">
                        Loading...
                      </div>
                    ) : categories.length > 0 ? (
                      <ul className="divide-y divide-gray-100 max-h-80 overflow-y-auto">
                        {categories.map((category) => (
                          <li
                            key={category.id}
                            className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-default"
                          >
                            {category.name}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="px-4 py-3 text-sm text-gray-500">
                        No categories available
                      </div>
                    )}
                  </div>
                </div>

                {/* About Us Dropdown */}
                <div className="relative about-dropdown">
                  <button
                    onClick={() => setShowAboutMenu(!showAboutMenu)}
                    className="flex items-center gap-1 text-gray-600 hover:text-purple-400 transition-colors"
                  >
                    About Us
                    <ChevronDown
                      size={16}
                      className={`transform transition-transform ${
                        showAboutMenu ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <div
                    className={`absolute top-full left-0 mt-2 w-72 bg-white rounded-md shadow-lg overflow-hidden transition-all duration-300 z-50 border border-gray-100 ${
                      showAboutMenu
                        ? "max-h-96 opacity-100"
                        : "max-h-0 opacity-0 pointer-events-none"
                    }`}
                  >
                    <div className="p-4 text-sm text-gray-700 space-y-2">
                      <p>
                        <strong>Name:</strong> AnyChecklist
                      </p>
                      <p>
                        <strong>What it is:</strong> A simple tool to create and
                        manage your checklists.
                      </p>
                      <p>
                        <strong>Why:</strong> Built by a student to help others
                        stay organized.
                      </p>
                      <p>
                        <strong>Special:</strong> Clean, mobile-friendly, with
                        user roles.
                      </p>
                      <p>
                        <strong>For:</strong> Students, professionals, and
                        anyone who loves order.
                      </p>
                      <p>
                        <strong>Team:</strong> Just me, Soumeya
                      </p>
                    </div>
                  </div>
                </div>

                {/* Contact Dropdown */}
                <div className="relative contact-dropdown">
                  <button
                    onClick={() => setShowContactMenu(!showContactMenu)}
                    className="flex items-center gap-1 text-gray-600 hover:text-purple-400 transition-colors"
                  >
                    Contact
                    <ChevronDown
                      size={16}
                      className={`transform transition-transform ${
                        showContactMenu ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <div
                    className={`absolute top-full left-0 mt-2 w-72 bg-white rounded-md shadow-lg overflow-hidden transition-all duration-300 z-50 border border-gray-100 ${
                      showContactMenu
                        ? "max-h-96 opacity-100"
                        : "max-h-0 opacity-0 pointer-events-none"
                    }`}
                  >
                    <div className="p-4 text-sm text-gray-700 space-y-2">
                      <p>
                        <strong>Email:</strong> support@anychecklist.app
                      </p>
                      <p>
                        <strong>Phone:</strong> +213 770 000 123
                      </p>
                      <p>
                        <strong>Social:</strong> @AnyChecklist on Twitter,
                        Instagram
                      </p>
                      <p>
                        <strong>Location:</strong> Algiers, Algeria
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Side */}
          <div
            className="hidden md:flex items-center space-x-4"
            style={isAdmin() ? { marginLeft: "-0.7cm" } : {}}
          >
            {isAuthenticated ? (
              <>
                {isAdmin() && (
                  <Link
                    to={isAdminView ? "/Home" : "/admin/stats"}
                    className="flex items-center text-gray-600 hover:text-purple-400 transition-colors"
                    onClick={() => setIsAdminView(!isAdminView)}
                  >
                    {isAdminView ? "Go to main website" : "Go to Admin Panel"}
                  </Link>
                )}
                <div className="relative profile-dropdown">
                  <button
                    onClick={toggleProfileMenu}
                    className="w-10 h-10 bg-purple-100 rounded-md flex items-center justify-center hover:bg-purple-200 transition-colors"
                  >
                    <User className="text-purple-500" size={20} />
                  </button>

                  {showProfileMenu && (
                    <div className="absolute right-0 mt-2 w-60 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-100">
                      <Link
                        to="/profile"
                        className="block px-4 py-2 text-gray-700 hover:bg-gray-100 flex items-center"
                      >
                        <User size={16} className="mr-2" />
                        Profile
                      </Link>
                      <Link
                        to="/my-checklists"
                        className="block px-4 py-2 text-gray-700 hover:bg-gray-100 flex items-center"
                      >
                        <CheckCheck size={16} className="mr-2" />
                        Mes checklists
                      </Link>
                      <Link
                        to="/my-used-checklists"
                        className="block px-4 py-2 text-gray-700 hover:bg-gray-100 flex items-center"
                      >
                        <ClipboardCheck size={16} className="mr-2" />
                        My Used Checklists
                      </Link>
                      <Link
                        to="/favoris"
                        className="block px-4 py-2 text-gray-700 hover:bg-gray-100 flex items-center"
                      >
                        <Heart size={16} className="mr-2" />
                        Favoris
                      </Link>

                      {isModerator() && (
                        <div className="border-t border-gray-100 pt-1 mt-1">
                          <div className="px-4 py-1 text-sm font-medium text-gray-500">
                            Modération de contenu
                          </div>

                          <Link
                            to="/reported-checklists"
                            className="block px-4 py-2 text-gray-700 hover:bg-gray-100 flex items-center"
                          >
                            <Flag size={16} className="mr-2" />
                            Checklists signalées
                          </Link>
                        </div>
                      )}
                      <div className="border-t border-gray-100 pt-1 mt-1">
                        <button
                          onClick={logout}
                          className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 flex items-center"
                        >
                          <LogOut size={16} className="mr-2" />
                          Se déconnecter
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to={"/login"}>
                  <button className="text-gray-600 hover:text-purple-400 px-4 py-2 rounded-md">
                    Sign in
                  </button>
                </Link>
                <Link to="/signup">
                  <button className="bg-purple-400 hover:bg-purple-500 px-4 py-2 rounded-md text-white">
                    Sign up
                  </button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile icon */}
          <div className="md:hidden">
            <button
              onClick={toggleMobileMenu}
              className="text-gray-600 hover:text-purple-400"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white py-4 px-4 border-t border-gray-100">
            <div className="space-y-4">
              {isAuthenticated ? (
                <>
                  {isAdmin() && (
                    <Link
                      to={isAdminView ? "/Home" : "/admin/stats"}
                      className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md"
                      onClick={() => {
                        setIsAdminView(!isAdminView);
                        setMobileMenuOpen(false);
                      }}
                    >
                      {isAdminView ? "Go to main website" : "Go to Admin Panel"}
                    </Link>
                  )}

                  <Link
                    to="/Home"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md flex items-center"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Home size={16} className="mr-2" />
                    Home
                  </Link>

                  {/* Mobile Categories Dropdown */}
                  <div className="relative">
                    <button
                      onClick={toggleCategoriesMenu}
                      className="w-full flex items-center justify-between px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md"
                    >
                      <div className="flex items-center">
                        <LayoutGrid size={16} className="mr-2" />
                        Categories
                      </div>
                      <ChevronDown
                        size={16}
                        className={`transform transition-transform ${
                          showCategoriesMenu ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    <div
                      className={`overflow-hidden transition-all duration-300 ${
                        showCategoriesMenu
                          ? "max-h-96 opacity-100 mt-2"
                          : "max-h-0 opacity-0"
                      }`}
                    >
                      {loadingCategories ? (
                        <div className="px-6 py-2 text-sm text-gray-500">
                          Loading...
                        </div>
                      ) : categories.length > 0 ? (
                        <ul className="pl-6 space-y-1 mt-1">
                          {categories.map((category) => (
                            <li
                              key={category.id}
                              className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md"
                            >
                              {category.name}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="px-6 py-2 text-sm text-gray-500">
                          No categories available
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Mobile About Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setShowAboutMenu(!showAboutMenu)}
                      className="w-full flex items-center justify-between px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md"
                    >
                      <span>About Us</span>
                      <ChevronDown
                        size={16}
                        className={`transform transition-transform ${
                          showAboutMenu ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    <div
                      className={`overflow-hidden transition-all duration-300 ${
                        showAboutMenu
                          ? "max-h-96 opacity-100 mt-2"
                          : "max-h-0 opacity-0"
                      }`}
                    >
                      <div className="px-6 py-2 text-sm text-gray-700 space-y-2">
                        <p>
                          <strong>Name:</strong> AnyChecklist
                        </p>
                        <p>
                          <strong>What it is:</strong> A simple tool to create
                          and manage your checklists.
                        </p>
                        <p>
                          <strong>Team:</strong> Just me, Soumeya
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Mobile Contact Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setShowContactMenu(!showContactMenu)}
                      className="w-full flex items-center justify-between px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md"
                    >
                      <span>Contact</span>
                      <ChevronDown
                        size={16}
                        className={`transform transition-transform ${
                          showContactMenu ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    <div
                      className={`overflow-hidden transition-all duration-300 ${
                        showContactMenu
                          ? "max-h-96 opacity-100 mt-2"
                          : "max-h-0 opacity-0"
                      }`}
                    >
                      <div className="px-6 py-2 text-sm text-gray-700 space-y-2">
                        <p>
                          <strong>Email:</strong> support@anychecklist.app
                        </p>
                        <p>
                          <strong>Social:</strong> @AnyChecklist on Twitter,
                          Instagram
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Profile Links */}
                  <div className="border-t border-gray-200 pt-2 mt-2">
                    <Link
                      to="/profile"
                      className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md flex items-center"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <User size={16} className="mr-2" />
                      Profile
                    </Link>
                    <Link
                      to="/my-checklists"
                      className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md flex items-center"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <CheckCheck size={16} className="mr-2" />
                      Mes checklists
                    </Link>
                    <Link
                      to="/my-used-checklists"
                      className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md flex items-center"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <ClipboardCheck size={16} className="mr-2" />
                      My Used Checklists
                    </Link>
                    <Link
                      to="/favoris"
                      className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md flex items-center"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Heart size={16} className="mr-2" />
                      Favoris
                    </Link>

                    {isModerator() && (
                      <>
                        <div className="px-4 py-2 text-sm font-medium text-gray-500">
                          Modération de contenu
                        </div>
                        <Link
                          to="/reported-checklists"
                          className="block px-6 py-2 text-gray-700 hover:bg-gray-100 rounded-md flex items-center"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <Flag size={16} className="mr-2" />
                          Checklists signalées
                        </Link>
                      </>
                    )}

                    <button
                      onClick={() => {
                        logout();
                        setMobileMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md flex items-center"
                    >
                      <LogOut size={16} className="mr-2" />
                      Se déconnecter
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col space-y-3 pt-2">
                  <Link
                    to="/login"
                    className="block text-center px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/signup"
                    className="block text-center px-4 py-2 bg-purple-400 hover:bg-purple-500 text-white rounded-md"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;

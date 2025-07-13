import {
  PencilSquareIcon,
  Squares2X2Icon,
  ShareIcon,
  HeartIcon,
} from "@heroicons/react/24/outline";
import heroimage from "../assets/hero.png";
import Footer from './footer';
import Navbar from './navbar';
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Hero = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        <section className="text-center mt-20 px-4 lg:px-8">
          <div className="max-w-screen-xl mx-auto">
            <h1 className="text-3xl md:text-5xl font-display font-semibold mb-6">
              Organize your life with{" "}
              <span className="text-purple-400">Anychecklist</span>
            </h1>
            <p className="text-base md:text-lg text-gray-600 max-w-3xl mx-auto mb-8">
              Create, organize and share your custom checklists.
              Organize your mind or grow your business the right way.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4 mb-12">
              {isAuthenticated ? (
                <Link to={"/dashboard"}>
                  <button className="bg-purple-400 hover:bg-purple-500 transition-transform transform hover:scale-105 rounded-md text-white px-6 py-3 text-lg">
                    Dashboard
                  </button>
                </Link>
              ) : (
                <>
                  <Link to={"/signup"}>
                    <button className="bg-purple-400 hover:bg-purple-500 transition-transform transform hover:scale-105 rounded-md text-white px-6 py-3 text-lg">
                      Sign Up
                    </button>
                  </Link>
                  <Link to={"/dashboard"}>
                    <button className="border border-gray-300 rounded-md hover:bg-gray-100 text-gray-700 px-6 py-3 text-lg">
                      Explore
                    </button>
                  </Link>
                </>
              )}
            </div>
            <div className="relative max-w-screen-lg mx-auto px-4">
              <div className="rounded-2xl overflow-hidden shadow-2xl border border-gray-100">
                <img
                  src={heroimage}
                  alt="Hero"
                  className="w-full object-cover"
                />
                <div className="absolute bottom-0 left-0 m-2 md:m-6 p-4 md:p-8 bg-white bg-opacity-70 rounded-xl">
                  <h3 className="text-lg md:text-2xl font-semibold text-black">
                    Create beautiful checklists
                  </h3>
                  <p className="text-sm text-gray-700">
                    Customize and organize your tasks with ease
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 bg-white px-4">
          <div className="max-w-screen-xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-2xl md:text-3xl font-display font-semibold mb-4 text-gray-800">
                Why Choose Anychecklist
              </h2>
              <p className="text-base md:text-lg text-gray-600 max-w-2xl mx-auto">
                A simple platform with everything you need to stay organized.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="bg-white rounded-xl p-6 border border-gray-100 shadow transition-all duration-200 hover:shadow-md">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <PencilSquareIcon className="w-6 h-6 text-purple-500" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-gray-800">
                  Create
                </h3>
                <p className="text-gray-600">
                  Create custom checklists for all your tasks.
                </p>
              </div>

              <div className="bg-white rounded-xl p-6 border border-gray-100 shadow transition-all duration-200 hover:shadow-md">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <Squares2X2Icon className="w-6 h-6 text-purple-500" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-gray-800">
                  Organize
                </h3>
                <p className="text-gray-600">
                  Sort and track your tasks to stay on the right path.
                </p>
              </div>

              <div className="bg-white rounded-xl p-6 border border-gray-100 shadow transition-all duration-200 hover:shadow-md">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <ShareIcon className="w-6 h-6 text-purple-500" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-gray-800">
                  Share
                </h3>
                <p className="text-gray-600">
                  Share your lists with friends, family or colleagues.
                </p>
              </div>

              <div className="bg-white rounded-xl p-6 border border-gray-100 shadow transition-all duration-200 hover:shadow-md">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4 ">
                  <HeartIcon className="w-6 h-6 text-purple-500" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-gray-800">
                  Favorite
                </h3>
                <p className="text-gray-600">
                  Highlight your favorite lists for easy access anytime.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-xl p-6 border border-gray-100 shadow transition-all duration-200 hover:shadow-md mx-4 mb-8">
          <div className="max-w-screen-xl mx-auto px-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-display font-semibold mb-4 text-gray-900">
                  Ready to get organized?
                </h2>
                <p className="text-gray-700 max-w-lg">
                  Manage all your projects, your way
                </p>
              </div>
              {isAuthenticated ? (
                <Link to={"/dashboard"}>
                  <button className="bg-purple-400 hover:bg-purple-500 transition-transform duration-300 hover:scale-105 px-8 py-4 text-lg font-medium rounded-md text-white">
                    Dashboard
                  </button>
                </Link>
              ) : (
                <Link to={"/signup"}>
                  <button className="bg-purple-400 hover:bg-purple-500 transition-transform duration-300 hover:scale-105 px-8 py-4 text-lg font-medium rounded-md text-white">
                    Get Started
                  </button>
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Hero;
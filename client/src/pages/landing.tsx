import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useLocalStore } from "@/store/localStore";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Tag, Clock, FileText } from "lucide-react";

export default function Landing() {
  const [, setLocation] = useLocation();
  const [searchLocation, setSearchLocation] = useState("");
  const store = useLocalStore();

  // Only clear data on first app initialization (one-time setup)
  useEffect(() => {
    const hasInitialized = localStorage.getItem('app_initialized');
    if (!hasInitialized) {
      // First time setup - clear any old data
      const keysToRemove = [
        'inspect_now_data',
        'inspect_now_auth', 
        'inspect_now_user',
        'inspect_now_users',
        'inspect_now_session',
        'inspect_now_inspector_profile',
        'inspect_now_all_inspector_profiles',
        'inspect_now_requests'
      ];
      
      keysToRemove.forEach(key => {
        localStorage.removeItem(key);
      });
      
      localStorage.setItem('app_initialized', 'true');
    }
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLocation("/inspectors");
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary to-blue-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-hero-title">
              Find a home inspector in minutes
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-12 max-w-3xl mx-auto" data-testid="text-hero-subtitle">
              Connect with licensed, experienced home inspectors in your area. Get detailed reports and peace of mind for your property purchase.
            </p>
            
            {/* Search Form */}
            <div className="max-w-2xl mx-auto">
              <div className="bg-white rounded-xl shadow-xl p-8">
                <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <label htmlFor="location" className="sr-only">Enter city or ZIP code</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted h-5 w-5" />
                      <Input 
                        type="text" 
                        id="location" 
                        name="location"
                        placeholder="Enter city or ZIP code" 
                        className="w-full pl-12 pr-4 py-4 text-secondary border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-lg"
                        value={searchLocation}
                        onChange={(e) => setSearchLocation(e.target.value)}
                        data-testid="input-search-location"
                      />
                    </div>
                  </div>
                  <Button 
                    type="submit" 
                    className="bg-accent hover:bg-green-600 text-white font-semibold py-4 px-8 rounded-lg transition-colors text-lg min-w-[160px]"
                    data-testid="button-search"
                  >
                    <Search className="mr-2 h-5 w-5" />
                    Search
                  </Button>
                </form>
                
                {/* Alternative Action */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <p className="text-secondary text-center mb-4">Or let inspectors come to you:</p>
                  <Button 
                    onClick={() => setLocation('/post')}
                    variant="outline"
                    className="w-full py-3 text-lg border-2 border-primary text-primary hover:bg-primary hover:text-white"
                    data-testid="button-post-request-cta"
                  >
                    <FileText className="mr-2 h-5 w-5" />
                    Post Your Inspection Request
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Benefits Highlight */}
      <section className="py-12 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-primary to-blue-600 rounded-2xl p-8 text-center shadow-lg">
            <div className="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-12 text-white">
              <div className="flex items-center space-x-2" data-testid="highlight-book-fast">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <Clock className="h-4 w-4" />
                </div>
                <span className="font-semibold text-lg">Book in 60 secs</span>
              </div>
              
              <div className="hidden md:block w-px h-8 bg-white/30"></div>
              <div className="block md:hidden w-8 h-px bg-white/30"></div>
              
              <div className="flex items-center space-x-2" data-testid="highlight-onsite-fast">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <MapPin className="h-4 w-4" />
                </div>
                <span className="font-semibold text-lg">On‑site within 48 hours</span>
              </div>
              
              <div className="hidden md:block w-px h-8 bg-white/30"></div>
              <div className="block md:hidden w-8 h-px bg-white/30"></div>
              
              <div className="flex items-center space-x-2" data-testid="highlight-report-fast">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <FileText className="h-4 w-4" />
                </div>
                <span className="font-semibold text-lg">Report same day</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-secondary mb-4" data-testid="text-features-title">
              Why Choose Lumina?
            </h2>
            <p className="text-xl text-muted max-w-2xl mx-auto" data-testid="text-features-subtitle">
              Professional home inspection services you can trust
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6" data-testid="feature-licensed">
              <div className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center mx-auto mb-4">
                <Tag className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold text-secondary mb-3">Licensed Professionals</h3>
              <p className="text-muted">All inspectors are licensed and certified with years of experience</p>
            </div>
            
            <div className="text-center p-6" data-testid="feature-scheduling">
              <div className="w-16 h-16 bg-accent text-white rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold text-secondary mb-3">Fast Scheduling</h3>
              <p className="text-muted">Book inspections quickly with real-time availability</p>
            </div>
            
            <div className="text-center p-6" data-testid="feature-reports">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold text-secondary mb-3">Detailed Reports</h3>
              <p className="text-muted">Comprehensive inspection reports with photos and recommendations</p>
            </div>
          </div>
        </div>
      </section>

      {/* Certifications Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-secondary mb-4" data-testid="text-certifications-title">
              Our inspectors have these certifications
            </h2>
            <p className="text-xl text-muted max-w-3xl mx-auto" data-testid="text-certifications-subtitle">
              Trust in professional expertise backed by industry-leading certifications
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center justify-items-center">
            {/* InterNACHI - Highlighted */}
            <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border-2 border-blue-200 shadow-lg transform hover:scale-105 transition-transform" data-testid="certification-internachi">
              <div className="mb-4">
                <img 
                  src={new URL("../../../attached_assets/image_1756078247906.png", import.meta.url).href}
                  alt="InterNACHI Certified Professional Inspector"
                  className="h-24 w-24 mx-auto object-contain"
                />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">InterNACHI</h3>
              <p className="text-sm text-gray-600">Certified Professional Inspector</p>
              <div className="mt-2">
                <span className="inline-block px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded-full">
                  Featured Certification
                </span>
              </div>
            </div>

            {/* ASHI - Highlighted */}
            <div className="text-center p-6 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl border-2 border-yellow-200 shadow-lg transform hover:scale-105 transition-transform" data-testid="certification-ashi">
              <div className="mb-4">
                <img 
                  src={new URL("../../../attached_assets/image_1756078240640.png", import.meta.url).href}
                  alt="ASHI American Society of Home Inspectors"
                  className="h-24 w-24 mx-auto object-contain"
                />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">ASHI</h3>
              <p className="text-sm text-gray-600">American Society of Home Inspectors</p>
              <div className="mt-2">
                <span className="inline-block px-3 py-1 bg-yellow-600 text-white text-xs font-medium rounded-full">
                  Featured Certification
                </span>
              </div>
            </div>

            {/* SPCB */}
            <div className="text-center p-6 bg-gray-50 rounded-xl border border-gray-200 hover:shadow-md transition-shadow" data-testid="certification-spcb">
              <div className="mb-4">
                <img 
                  src={new URL("../../../attached_assets/image_1756078245185.png", import.meta.url).href}
                  alt="SPCB Structural Pest Control Board"
                  className="h-24 w-24 mx-auto object-contain"
                />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">SPCB</h3>
              <p className="text-sm text-gray-600">Structural Pest Control Board</p>
            </div>
          </div>

          <div className="mt-12 text-center">
            <p className="text-gray-600 max-w-4xl mx-auto" data-testid="text-certifications-note">
              All our inspectors maintain current certifications and continuing education requirements to ensure 
              the highest standards of professional service. These certifications represent thousands of hours 
              of training and field experience in residential property inspection.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

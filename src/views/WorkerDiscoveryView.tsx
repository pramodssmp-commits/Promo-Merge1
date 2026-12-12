import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import type { Listing, ListingCategory } from '../types';
import {
  Search,
  MapPin,
  Calendar,
  Users,
  ShieldCheck,
  ChevronRight,
  Filter,
  ShoppingBag,
  Film,
  TreePine,
  Laptop,
  Layers,
  X,
  SlidersHorizontal,
} from 'lucide-react';

interface WorkerDiscoveryViewProps {
  onSelectListing: (listing: Listing) => void;
}

const CATEGORY_CONFIG: Record<
  ListingCategory,
  { label: string; icon: React.FC<{ className?: string }> }
> = {
  retail_promotion: { label: 'Retail Promotion', icon: ShoppingBag },
  event_operations: { label: 'Event Operations', icon: Layers },
  production_crew: { label: 'Production Crew', icon: Film },
  civic_public: { label: 'Civic & Community', icon: TreePine },
  tech_event: { label: 'Tech & Conference', icon: Laptop },
};

export const WorkerDiscoveryView: React.FC<WorkerDiscoveryViewProps> = ({ onSelectListing }) => {
  const { listings, applications } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'recommended' | 'pay_high' | 'duration_short'>('recommended');

  // Extract distinct neighborhoods
  const neighborhoods = useMemo(() => {
    const set = new Set<string>();
    listings.forEach((l) => {
      const area = l.neighborhood.split('(')[0].trim();
      set.add(area);
    });
    return Array.from(set);
  }, [listings]);

  const hasActiveFilters =
    searchTerm.trim() !== '' || selectedCategory !== 'all' || selectedNeighborhood !== 'all';

  // Filter listings
  const filteredListings = useMemo(() => {
    const list = listings.filter((l) => {
      // Must be published to be discovered by workers
      if (l.status !== 'published') return false;

      // Category filter
      if (selectedCategory !== 'all' && l.category !== selectedCategory) return false;

      // Neighborhood filter
      if (
        selectedNeighborhood !== 'all' &&
        !l.neighborhood.toLowerCase().includes(selectedNeighborhood.toLowerCase())
      ) {
        return false;
      }

      // Search term
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchesTitle = l.title.toLowerCase().includes(query);
        const matchesDesc = l.description.toLowerCase().includes(query);
        const matchesNeighborhood = l.neighborhood.toLowerCase().includes(query);
        const matchesRoles = l.roles.some((r) => r.roleTitle.toLowerCase().includes(query));
        const matchesProvider = l.providerName.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc && !matchesNeighborhood && !matchesRoles && !matchesProvider) {
          return false;
        }
      }

      return true;
    });

    if (sortBy === 'pay_high') {
      return [...list].sort((a, b) => b.paymentAmount - a.paymentAmount);
    }
    if (sortBy === 'duration_short') {
      return [...list].sort((a, b) => a.durationHoursPerDay - b.durationHoursPerDay);
    }
    return list;
  }, [listings, selectedCategory, selectedNeighborhood, searchTerm, sortBy]);

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setSelectedNeighborhood('all');
    setSortBy('recommended');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-[#0c281e] text-white p-6 sm:p-10 mb-8 shadow-xl border border-emerald-900/50">
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-96 h-96 rounded-full bg-emerald-700/20 blur-3xl pointer-events-none"></div>
        <div className="max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-900/90 text-lime-400 border border-emerald-700/60 text-xs font-bold uppercase tracking-wider mb-4">
            <span className="w-2 h-2 rounded-full bg-lime-400 animate-ping"></span>
            Verified Local Work Opportunities
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mb-3 leading-tight">
            Connect with neighborhood businesses and community events
          </h1>
          <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed font-normal">
            Transparent pay rates, clear role responsibilities, and safe evidence-verified shift reports across Bengaluru.
          </p>
        </div>
      </div>

      {/* Search and Filters Hub */}
      <div className="bg-white p-5 rounded-2xl shadow-xs border border-zinc-200/90 mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Keyword Search */}
          <div className="md:col-span-6 relative">
            <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by role, store name, keyword, or locality..."
              className="w-full pl-10 pr-9 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white transition"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-3 text-zinc-400 hover:text-zinc-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Neighborhood Selector */}
          <div className="md:col-span-3 relative">
            <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-400" />
            <select
              value={selectedNeighborhood}
              onChange={(e) => setSelectedNeighborhood(e.target.value)}
              className="w-full pl-10 pr-8 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm text-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-700 transition"
            >
              <option value="all">All Neighborhoods ({listings.length})</option>
              {neighborhoods.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Control */}
          <div className="md:col-span-3 relative">
            <SlidersHorizontal className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full pl-10 pr-8 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm text-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-700 transition"
            >
              <option value="recommended">Sort: Recommended</option>
              <option value="pay_high">Sort: Highest Pay First</option>
              <option value="duration_short">Sort: Shortest Shift First</option>
            </select>
          </div>
        </div>

        {/* Category Pills & Clear Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-zinc-100">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scrollbar-none">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-1.5 rounded-full font-semibold whitespace-nowrap transition ${
                selectedCategory === 'all'
                  ? 'bg-[#0c281e] text-white shadow-xs'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              All Categories
            </button>
            {Object.entries(CATEGORY_CONFIG).map(([catKey, info]) => {
              const Icon = info.icon;
              const isSelected = selectedCategory === catKey;
              return (
                <button
                  key={catKey}
                  onClick={() => setSelectedCategory(catKey)}
                  className={`px-3.5 py-1.5 rounded-full font-medium whitespace-nowrap flex items-center gap-1.5 transition ${
                    isSelected
                      ? 'bg-[#0c281e] text-white shadow-xs font-semibold'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{info.label}</span>
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="text-xs font-semibold text-rose-700 hover:text-rose-900 flex items-center gap-1 px-2.5 py-1 bg-rose-50 border border-rose-200 rounded-lg transition"
            >
              <X className="w-3.5 h-3.5" />
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Openings Count Banner */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-base font-bold text-zinc-900 flex items-center gap-2.5">
          <span>Active Opportunities</span>
          <span className="text-xs bg-emerald-100 text-emerald-900 font-extrabold px-2.5 py-0.5 rounded-full">
            {filteredListings.length}
          </span>
        </h2>
        <span className="text-xs text-zinc-500 hidden sm:inline">
          Verified merchant & community organizer permits
        </span>
      </div>

      {/* Empty State */}
      {filteredListings.length === 0 && (
        <div className="bg-white rounded-3xl p-12 text-center border border-zinc-200 shadow-xs max-w-lg mx-auto my-8">
          <Filter className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-zinc-800 mb-1">No matching opportunities found</h3>
          <p className="text-xs text-zinc-500 mb-5 leading-relaxed">
            We couldn't find any opportunities matching your current filters. Try searching with broader keywords or resetting your filter choices.
          </p>
          <button
            onClick={handleClearFilters}
            className="px-5 py-2.5 bg-[#0c281e] text-white rounded-xl text-xs font-bold hover:bg-[#143e2f] transition"
          >
            Reset All Filters
          </button>
        </div>
      )}

      {/* Listings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredListings.map((listing) => {
          const catInfo = CATEGORY_CONFIG[listing.category];
          const CategoryIcon = catInfo?.icon || Layers;
          const userApplied = applications.find(
            (a) => a.listingId === listing.id
          );

          return (
            <div
              key={listing.id}
              onClick={() => onSelectListing(listing)}
              className="bg-white rounded-3xl border border-zinc-200/90 overflow-hidden shadow-xs hover:shadow-lg hover:border-emerald-700/80 transition-all duration-200 cursor-pointer flex flex-col group"
            >
              {/* Card Top Pill Bar */}
              <div className="p-5 pb-3 border-b border-zinc-100 flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200/70">
                    <CategoryIcon className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{catInfo?.label}</span>
                  </span>
                  <div className="text-xs font-semibold text-zinc-500 mt-1.5 truncate max-w-[200px]">
                    {listing.providerName}
                  </div>
                </div>

                {/* Organizer Permission Confirmation Badge */}
                {listing.organizerPermissionConfirmed && (
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full"
                    title={listing.organizerPermissionDetails}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Permit Verified
                  </span>
                )}
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="text-base font-bold text-zinc-900 group-hover:text-emerald-900 transition mb-2 leading-snug">
                  {listing.title}
                </h3>

                <p className="text-xs text-zinc-600 line-clamp-2 mb-4 leading-relaxed">
                  {listing.description}
                </p>

                {/* Location & Schedule Highlights */}
                <div className="space-y-1.5 text-xs text-zinc-600 mb-4 bg-zinc-50 p-3 rounded-2xl border border-zinc-150">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    <span className="font-semibold text-zinc-800 truncate">
                      {listing.neighborhood}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    <span>
                      {listing.startDate} • {listing.shiftHours}
                    </span>
                  </div>
                </div>

                {/* Roles and Openings breakdown */}
                <div className="mb-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2 flex items-center justify-between">
                    <span>Roles Available ({listing.roles.length})</span>
                    <span className="flex items-center gap-1 text-zinc-600 font-medium">
                      <Users className="w-3 h-3" />
                      {listing.totalHeadcount} positions
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {listing.roles.map((r) => {
                      const isFull = r.headcountFilled >= r.headcountNeeded;
                      return (
                        <div
                          key={r.id}
                          className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-xl bg-zinc-50 border border-zinc-150"
                        >
                          <span className="font-semibold text-zinc-800 truncate mr-2">
                            {r.roleTitle}
                          </span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-bold whitespace-nowrap ${
                              isFull
                                ? 'bg-zinc-200 text-zinc-600'
                                : 'bg-lime-100 text-lime-950 border border-lime-300/60'
                            }`}
                          >
                            {r.headcountFilled}/{r.headcountNeeded} filled
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Card Footer: Transparent Pay Terms */}
                <div className="mt-auto pt-3 border-t border-zinc-100 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">
                      Payment Agreement
                    </div>
                    <div className="text-sm font-extrabold text-[#0c281e]">
                      {listing.payRateDisplay}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-xs font-bold text-emerald-800 group-hover:translate-x-1 transition">
                    <span>{userApplied ? 'View Status' : 'Details & Apply'}</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

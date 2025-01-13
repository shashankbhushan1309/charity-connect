"use client";

import { useState, useEffect } from "react";
import { Heart, ArrowLeft, MapPin, Package, Clock, Filter } from "lucide-react";

export default function DonationsPage() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: "available",
    area: "",
    item_type: "",
  });
  const [claimModal, setClaimModal] = useState(null);
  const [claimData, setClaimData] = useState({ ngo_name: "", ngo_contact: "" });
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    fetchDonations();
  }, [filters]);

  const fetchDonations = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append("status", filters.status);
      if (filters.area) params.append("area", filters.area);
      if (filters.item_type) params.append("item_type", filters.item_type);

      const response = await fetch(`/api/donations?${params}`);
      const data = await response.json();
      setDonations(data.donations || []);
    } catch (error) {
      console.error("Error fetching donations:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClaim = async (donationId) => {
    setClaiming(true);
    try {
      const response = await fetch(`/api/donations/${donationId}/claim`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(claimData),
      });

      if (!response.ok) {
        throw new Error("Failed to claim donation");
      }

      setClaimModal(null);
      setClaimData({ ngo_name: "", ngo_contact: "" });
      fetchDonations();
    } catch (error) {
      console.error("Error claiming donation:", error);
      alert("Failed to claim donation. Please try again.");
    } finally {
      setClaiming(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <a href="/" className="flex items-center gap-2">
              <Heart
                className="text-orange-500"
                size={32}
                fill="currentColor"
              />
              <h1 className="text-2xl font-bold text-gray-900">
                CharityConnect
              </h1>
            </a>
            <a
              href="/"
              className="flex items-center gap-2 text-gray-700 hover:text-orange-500"
            >
              <ArrowLeft size={20} />
              <span>Back to Home</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Browse Donations
          </h2>
          <p className="text-lg text-gray-600">
            Find donations in your area and claim them for your NGO
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Filter size={20} className="text-gray-600" />
            <h3 className="font-semibold text-gray-900">Filters</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={filters.status}
                onChange={(e) =>
                  setFilters({ ...filters, status: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="">All</option>
                <option value="available">Available</option>
                <option value="claimed">Claimed</option>
                <option value="collected">Collected</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Area
              </label>
              <input
                type="text"
                value={filters.area}
                onChange={(e) =>
                  setFilters({ ...filters, area: e.target.value })
                }
                placeholder="Search by area..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Item Type
              </label>
              <input
                type="text"
                value={filters.item_type}
                onChange={(e) =>
                  setFilters({ ...filters, item_type: e.target.value })
                }
                placeholder="Search by type..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Donations Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            <p className="mt-4 text-gray-600">Loading donations...</p>
          </div>
        ) : donations.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-md">
            <Package className="mx-auto text-gray-400 mb-4" size={64} />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No donations found
            </h3>
            <p className="text-gray-600">
              Try adjusting your filters or check back later
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {donations.map((donation) => (
              <div
                key={donation.id}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
              >
                {donation.image_url && (
                  <img
                    src={donation.image_url}
                    alt={donation.item_type}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-lg font-bold text-gray-900">
                      {donation.item_type}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        donation.status === "available"
                          ? "bg-green-100 text-green-800"
                          : donation.status === "claimed"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {donation.status}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Package size={16} />
                      <span className="text-sm">
                        Quantity: {donation.quantity}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <MapPin size={16} />
                      <span className="text-sm">{donation.area}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Clock size={16} />
                      <span className="text-sm">
                        {formatDate(donation.pickup_time)}
                      </span>
                    </div>
                  </div>

                  {donation.description && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {donation.description}
                    </p>
                  )}

                  <div className="border-t pt-4">
                    <p className="text-xs text-gray-500 mb-2">
                      Donor: {donation.donor_name}
                    </p>
                    {donation.status === "available" && (
                      <button
                        onClick={() => setClaimModal(donation.id)}
                        className="w-full bg-orange-500 text-white py-2 rounded-lg font-semibold hover:bg-orange-600 transition-colors"
                      >
                        Claim for NGO
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Claim Modal */}
      {claimModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Claim Donation
            </h3>
            <p className="text-gray-600 mb-6">
              Enter your NGO details to claim this donation
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  NGO Name *
                </label>
                <input
                  type="text"
                  value={claimData.ngo_name}
                  onChange={(e) =>
                    setClaimData({ ...claimData, ngo_name: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="Your NGO name"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Contact *
                </label>
                <input
                  type="text"
                  value={claimData.ngo_contact}
                  onChange={(e) =>
                    setClaimData({ ...claimData, ngo_contact: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="Phone or email"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setClaimModal(null);
                  setClaimData({ ngo_name: "", ngo_contact: "" });
                }}
                className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleClaim(claimModal)}
                disabled={
                  claiming || !claimData.ngo_name || !claimData.ngo_contact
                }
                className="flex-1 bg-orange-500 text-white py-2 rounded-lg font-semibold hover:bg-orange-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {claiming ? "Claiming..." : "Confirm Claim"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

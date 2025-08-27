import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Building2,
  CreditCard,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Star,
} from "lucide-react";
import { Card, CardHeader, CardBody } from "../components/UI/Card";
import Button from "../components/UI/Button";
import { StatusBadge } from "../components/UI/Icons";
import { useAuth } from "../contexts/AuthContext";
import { Agency } from "../types/agency";

interface ApiResponse {
  success: boolean;
  user: {
    id: number;
    email: string;
    name: string;
    location: string;
    rating: number;
    credits: number;
    role: string;
    phoneNumber?: string;
    status: string;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
  };
}

interface CreditsResponse {
  success: boolean;
  credits: number;
}

const AgencyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getAuthHeaders } = useAuth();
  const [agency, setAgency] = useState<Agency | null>(null);
  const [creditAmount, setCreditAmount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingCredits, setIsUpdatingCredits] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creditsError, setCreditsError] = useState<string | null>(null);

  // Convert API user to Agency type
  const convertApiUserToAgency = (apiUser: ApiResponse["user"]): Agency => {
    return {
      id: apiUser.id,
      name: apiUser.name,
      email: apiUser.email,
      location: apiUser.location,
      role: apiUser.role,
      phone: apiUser.phoneNumber,
      address: apiUser.location, // Using location as address for now
      dateJoined: apiUser.createdAt,
      status: apiUser.status as "pending" | "approved" | "rejected",
      credits: apiUser.credits,
      completedBids: 0, // Not provided by API, defaulting to 0
      rating: apiUser.rating,
      logo: `https://ui-avatars.com/api/?name=${encodeURIComponent(
        apiUser.name
      )}&size=128&background=0D8ABC&color=fff`,
      description: `${apiUser.name} is a travel agency based in ${apiUser.location}.`,
    };
  };

  // Fetch credits from API
  const fetchCredits = async (agencyId: string) => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/credits/${agencyId}`,
        {
          method: "GET",
          headers: getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: CreditsResponse = await response.json();

      if (data.success) {
        // Update agency with current credits
        setAgency((prev) =>
          prev
            ? {
                ...prev,
                credits: data.credits,
              }
            : null
        );
      } else {
        throw new Error("Failed to fetch credits");
      }
    } catch (err) {
      console.error("Error fetching credits:", err);
      setCreditsError(
        err instanceof Error ? err.message : "Failed to fetch credits"
      );
    }
  };

  // Fetch agency details from API
  useEffect(() => {
    const fetchAgency = async () => {
      if (!id) {
        setError("Agency ID is required");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(
          `http://localhost:8080/api/users/profile?id=${id}`,
          {
            method: "GET",
            headers: getAuthHeaders(),
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: ApiResponse = await response.json();

        if (data.success && data.user) {
          const agencyData = convertApiUserToAgency(data.user);
          setAgency(agencyData);

          // Fetch current credits after agency data is loaded
          await fetchCredits(id);
        } else {
          throw new Error("Failed to fetch agency details");
        }
      } catch (err) {
        console.error("Error fetching agency:", err);
        setError(
          err instanceof Error
            ? err.message
            : "An error occurred while fetching agency details"
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchAgency();
  }, [id, getAuthHeaders]);

  const handleAddCredits = async () => {
    if (!agency || creditAmount <= 0 || !id) return;

    try {
      setIsUpdatingCredits(true);
      setCreditsError(null);

      const response = await fetch(`http://localhost:8080/api/credits/${id}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ credits: creditAmount }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        // Update local state with new credits
        setAgency((prev) =>
          prev
            ? {
                ...prev,
                credits: (prev.credits || 0) + creditAmount,
              }
            : null
        );

        setCreditAmount(0);

        // Show success message (you can add a toast notification here)
        console.log(
          `Successfully added ${creditAmount} credits to ${agency.name}`
        );
      } else {
        throw new Error("Failed to update credits");
      }
    } catch (error) {
      console.error("Error updating credits:", error);
      setCreditsError(
        error instanceof Error ? error.message : "Failed to update credits"
      );
    } finally {
      setIsUpdatingCredits(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="w-12 h-12 rounded-full border-b-2 border-blue-600 animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 text-center">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Error
        </h2>
        <p className="mt-2 text-gray-600 dark:text-gray-400">{error}</p>
        <Button
          variant="primary"
          className="mt-4"
          onClick={() => navigate("/agencies")}>
          Back to Agencies
        </Button>
      </div>
    );
  }

  if (!agency) {
    return (
      <div className="py-12 text-center">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Agency not found
        </h2>
        <Button
          variant="primary"
          className="mt-4"
          onClick={() => navigate("/agencies")}>
          Back to Agencies
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex gap-3 items-center">
          <Building2 className="w-8 h-8 text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Agency Details
          </h1>
        </div>
        <Button variant="outline" onClick={() => navigate("/agencies")}>
          Back to Agencies
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="space-y-6 md:col-span-2">
          {/* Main Info Card */}
          <Card>
            <CardHeader className="flex gap-4 items-center">
              <img
                src={agency.logo}
                alt={agency.name}
                className="object-cover w-16 h-16 rounded-lg"
              />
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {agency.name}
                </h2>
                <div className="flex gap-2 items-center mt-1">
                  <StatusBadge status={agency.status || "pending"} />
                  <div className="flex gap-1 items-center">
                    <Star className="w-4 h-4 text-amber-400 fill-current" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {agency.rating || 0} Rating
                    </span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardBody>
              <div className="grid gap-4">
                <div className="flex gap-2 items-center">
                  <Mail className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-600 dark:text-gray-400">
                    {agency.email}
                  </span>
                </div>
                {agency.phone && (
                  <div className="flex gap-2 items-center">
                    <Phone className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-600 dark:text-gray-400">
                      {agency.phone}
                    </span>
                  </div>
                )}
                {agency.address && (
                  <div className="flex gap-2 items-center">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-600 dark:text-gray-400">
                      {agency.address}
                    </span>
                  </div>
                )}
                {agency.dateJoined && (
                  <div className="flex gap-2 items-center">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-600 dark:text-gray-400">
                      Joined {new Date(agency.dateJoined).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>

          {/* Description Card */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                About Agency
              </h3>
            </CardHeader>
            <CardBody>
              <p className="text-gray-600 dark:text-gray-400">
                {agency.description || `${agency.name} is a travel agency.`}
              </p>
            </CardBody>
          </Card>
        </div>

        {/* Credits and Stats */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Credits Management
              </h3>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">
                    Current Credits
                  </span>
                  <span className="text-2xl font-semibold text-gray-900 dark:text-white">
                    {agency.credits || 0}
                  </span>
                </div>

                {creditsError && (
                  <div className="p-2 text-sm text-red-600 bg-red-50 rounded dark:text-red-400 dark:bg-red-900/20">
                    {creditsError}
                  </div>
                )}

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Add Credits
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={creditAmount}
                    onChange={(e) =>
                      setCreditAmount(
                        Math.max(0, parseInt(e.target.value) || 0)
                      )
                    }
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white sm:text-sm"
                    disabled={isUpdatingCredits}
                  />
                  <Button
                    variant="primary"
                    fullWidth
                    leftIcon={<CreditCard className="w-4 h-4" />}
                    onClick={handleAddCredits}
                    disabled={creditAmount <= 0 || isUpdatingCredits}
                    isLoading={isUpdatingCredits}>
                    {isUpdatingCredits ? "Adding Credits..." : "Add Credits"}
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Performance Stats
              </h3>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">
                    Completed Bids
                  </span>
                  <span className="text-lg font-semibold text-gray-900 dark:text-white">
                    {agency.completedBids || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">
                    Rating
                  </span>
                  <div className="flex gap-1 items-center">
                    <Star className="w-5 h-5 text-amber-400 fill-current" />
                    <span className="text-lg font-semibold text-gray-900 dark:text-white">
                      {agency.rating || 0}
                    </span>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AgencyDetail;

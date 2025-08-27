import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardHeader, CardBody, CardFooter } from "../components/UI/Card";
import { StatusBadge } from "../components/UI/Icons";
import Button from "../components/UI/Button";
import { useAuth } from "../contexts/AuthContext";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Download,
  Star,
  Eye,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { Agency, ApiResponse } from "../types/agency";

const AgencyList: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "approved" | "rejected"
  >("all");
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const agenciesPerPage = 8;
  const { getAuthHeaders } = useAuth();

  // Fetch agencies from API
  useEffect(() => {
    const fetchAgencies = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          "http://localhost:8080/api/users?userType=agency",
          {
            headers: getAuthHeaders(),
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: ApiResponse = await response.json();

        if (data.success) {
          // Transform API data to include default values for optional fields
          const transformedAgencies = data.users.map((agency) => ({
            ...agency,
            status: agency.status || "pending",
            credits: agency.credits || 0,
            completedBids: agency.completedBids || 0,
            rating: agency.rating || 1,
            logo:
              agency.logo ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                agency.name
              )}&size=128&background=${Math.floor(
                Math.random() * 16777215
              ).toString(16)}&color=fff`,
          }));

          setAgencies(transformedAgencies);
        } else {
          throw new Error("Failed to fetch agencies");
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "An error occurred while fetching agencies"
        );
        console.error("Error fetching agencies:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAgencies();
  }, [getAuthHeaders]);

  const handleApproveAgency = async (agencyId: number) => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/users/${agencyId}/verify`,
        {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            status: "approved",
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        // Update local state to reflect the change
        setAgencies((prevAgencies) =>
          prevAgencies.map((agency) =>
            agency.id === agencyId
              ? { ...agency, status: "approved" as const }
              : agency
          )
        );
      } else {
        throw new Error(data.message || "Failed to approve agency");
      }
    } catch (err) {
      console.error("Error approving agency:", err);
      alert(err instanceof Error ? err.message : "Failed to approve agency");
    }
  };

  const handleRejectAgency = async (agencyId: number) => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/users/${agencyId}/verify`,
        {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            status: "rejected",
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        // Update local state to reflect the change
        setAgencies((prevAgencies) =>
          prevAgencies.map((agency) =>
            agency.id === agencyId
              ? { ...agency, status: "rejected" as const }
              : agency
          )
        );
      } else {
        throw new Error(data.message || "Failed to reject agency");
      }
    } catch (err) {
      console.error("Error rejecting agency:", err);
      alert(err instanceof Error ? err.message : "Failed to reject agency");
    }
  };

  // Filter agencies based on search term and status
  const filteredAgencies = agencies.filter(
    (agency) =>
      (agency.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agency.email.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (statusFilter === "all" || agency.status === statusFilter)
  );

  // Pagination logic
  const indexOfLastAgency = currentPage * agenciesPerPage;
  const indexOfFirstAgency = indexOfLastAgency - agenciesPerPage;
  const currentAgencies = filteredAgencies.slice(
    indexOfFirstAgency,
    indexOfLastAgency
  );
  const totalPages = Math.ceil(filteredAgencies.length / agenciesPerPage);

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  // Rating stars
  const renderRating = (rating: number) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        size={16}
        className={
          i < rating
            ? "fill-amber-400 text-amber-400"
            : "text-gray-300 dark:text-gray-600"
        }
      />
    ));
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto border-b-2 border-blue-500 rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            Loading agencies...
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="mb-2 text-lg text-red-500">Error</div>
          <p className="mb-4 text-gray-600 dark:text-gray-400">{error}</p>
          <Button variant="primary" onClick={() => window.location.reload()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Travel Agencies
        </h1>

        <div className="flex flex-col w-full gap-3 sm:flex-row md:w-auto">
          <div className="relative flex-grow">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="w-5 h-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full py-2 pl-10 pr-3 leading-5 text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-md dark:bg-gray-800 dark:border-gray-700 dark:placeholder-gray-400 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="Search agencies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="block w-full px-3 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm sm:w-auto dark:border-gray-700 dark:bg-gray-800 focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:text-gray-300"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value as "all" | "pending" | "approved" | "rejected"
              )
            }>
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          <Button
            variant="outline"
            leftIcon={<Download size={16} />}
            className="whitespace-nowrap">
            Export
          </Button>
        </div>
      </div>

      {currentAgencies.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-gray-500 dark:text-gray-400">No agencies found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {currentAgencies.map((agency) => (
            <Card key={agency.id} className="flex flex-col h-full">
              <CardHeader className="flex-shrink-0 pb-3">
                <div className="flex items-center space-x-3">
                  <img
                    src={agency.logo}
                    alt={agency.name}
                    className="object-cover w-12 h-12 rounded-full"
                  />
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                      {agency.name}
                    </h3>
                    <div className="flex items-center mt-1 space-x-1">
                      {renderRating(agency.rating || 1)}
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardBody className="flex-grow">
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Email
                    </p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {agency.email}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Location
                    </p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {agency.location}
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Status
                      </p>
                      <StatusBadge status={agency.status || "pending"} />
                    </div>

                    <div className="text-right">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Credits
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {(agency.credits || 0).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {agency.dateJoined && (
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Joined
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {new Date(agency.dateJoined).toLocaleDateString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          }
                        )}
                      </p>
                    </div>
                  )}
                </div>
              </CardBody>

              <CardFooter className="flex items-center justify-between flex-shrink-0 pt-4 space-x-2">
                {(agency.status || "pending") === "pending" ? (
                  <>
                    <Button
                      variant="success"
                      size="sm"
                      leftIcon={<CheckCircle size={16} />}
                      className="flex-1"
                      onClick={() => handleApproveAgency(agency.id)}>
                      Approve
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      leftIcon={<XCircle size={16} />}
                      className="flex-1"
                      onClick={() => handleRejectAgency(agency.id)}>
                      Reject
                    </Button>
                  </>
                ) : (
                  <Link to={`/agencies/${agency.id}`} className="w-full">
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={<Eye size={16} />}
                      fullWidth>
                      View Details
                    </Button>
                  </Link>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {filteredAgencies.length > 0 && (
        <div className="flex items-center justify-between mt-6">
          <div className="text-sm text-gray-700 dark:text-gray-300">
            Showing{" "}
            <span className="font-medium">{indexOfFirstAgency + 1}</span> to{" "}
            <span className="font-medium">
              {indexOfLastAgency > filteredAgencies.length
                ? filteredAgencies.length
                : indexOfLastAgency}
            </span>{" "}
            of <span className="font-medium">{filteredAgencies.length}</span>{" "}
            agencies
          </div>

          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={prevPage}
              disabled={currentPage === 1}
              leftIcon={<ChevronLeft size={16} />}>
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={nextPage}
              disabled={currentPage === totalPages}
              rightIcon={<ChevronRight size={16} />}>
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgencyList;
